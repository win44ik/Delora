import { useEffect, useState, useRef } from "react";
import { doc, onSnapshot, deleteDoc, updateDoc, setDoc } from "firebase/firestore";
import { useSearchParams } from "react-router-dom";
import { db } from "../../services/firebase";
import { ArrowLeft, Calendar, Trash2, ExternalLink, Edit } from "lucide-react";
import type { AppProps } from "../types";
import { readFile, MAX_FILE } from "./Freelance";
import { MAX_PORTFOLIO_DOC_CHARS, packFilesWithinBudget } from "../utils/files";

type PortfolioFile = { name: string; data: string };

const fileIcon = (name: string) => {
  const n = (name || "").toLowerCase();
  if (/\.(png|jpe?g|gif|webp|svg)$/.test(n)) return "🖼";
  if (/\.pdf$/.test(n)) return "📄";
  if (/\.(doc|docx|odt|rtf)$/.test(n)) return "📝";
  if (/\.(xls|xlsx|csv|ods)$/.test(n)) return "📊";
  if (/\.(ppt|pptx|odp)$/.test(n)) return "📑";
  if (/\.(zip|rar|7z)$/.test(n)) return "📦";
  if (/\.(mp3|wav|ogg)$/.test(n)) return "🎵";
  if (/\.(mp4|webm|mov)$/.test(n)) return "🎬";
  return "📎";
};

const isImage = (name: string, data?: string) =>
  /\.(png|jpe?g|gif|webp|svg)$/i.test(name || "") ||
  (typeof data === "string" && data.startsWith("data:image"));

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 14px",
  borderRadius: 11,
  border: "1.5px solid #D8DEE9",
  backgroundColor: "rgba(22,72,132,0.04)",
  color: "#0F172A",
  fontSize: "0.87rem",
  outline: "none",
  boxSizing: "border-box",
};

export default function PortfolioDetailPage({
  currentUser,
  users,
  listings,
  onNavigate,
  isAdmin,
}: AppProps) {
  const [params] = useSearchParams();
  const portfolioId = params.get("portfolioId") || "";
  const userId = params.get("userId") || "";

  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ title: "", text: "", link: "" });
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_FILES = 7;

  const owner = users?.find((u) => u.id === userId) || null;
  const isOwn = currentUser?.id === userId;
  const ownerListings = owner
    ? (listings || []).filter((l: any) => l.userId === owner.id && l.status === "approved")
    : [];
  const getDeclension = (n: number) => {
    const abs = Math.abs(n) % 100;
    const n1 = abs % 10;
    if (abs > 10 && abs < 20) return "заказов и услуг";
    if (n1 === 1) return "заказ и услуга";
    if (n1 >= 2 && n1 <= 4) return "заказа и услуги";
    return "заказов и услуг";
  };

  useEffect(() => {
    if (!userId || !portfolioId) {
      setLoading(false);
      return;
    }
    const ref = doc(db, `users/${userId}/portfolio`, portfolioId);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setItem(snap.exists() ? { id: snap.id, ...snap.data() } : null);
        setLoading(false);
      },
      () => {
        setItem(null);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [userId, portfolioId]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center" style={{ color: "#64748B" }}>
        Загрузка…
      </div>
    );
  }

  if (!item || (!isOwn && !isAdmin && item.status && item.status !== "approved")) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h2 style={{ fontSize: "1.2rem", color: "#0F172A", marginBottom: 8 }}>
          {item && !isOwn && !isAdmin ? "Кейс ещё не опубликован" : "Кейс не найден"}
        </h2>
        <button
          type="button"
          onClick={() =>
            isOwn
              ? onNavigate("profile")
              : userId
                ? onNavigate("public-profile", { userId })
                : onNavigate("home")
          }
          className="px-5 py-2.5 rounded-xl mt-4"
          style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.9rem", fontWeight: 600 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
        >
          {isOwn ? "Назад в профиль" : "Вернуться назад"}
        </button>
      </div>
    );
  }

  const files: PortfolioFile[] =
    Array.isArray(item.files) && item.files.length
      ? item.files
      : item.file
        ? [item.file]
        : [];
  const current = files[currentIndex];

  const statusBadge = () => {
    if (item.status === "pending") return { text: "На модерации", color: "#B45309", bg: "#FEF3C7" };
    if (item.status === "rejected") return { text: "Отклонено", color: "#c0392b", bg: "rgba(192,57,43,0.1)" };
    return { text: "Опубликовано", color: "#15803D", bg: "#DCFCE7" };
  };
  const st = statusBadge();

  const handleDelete = async () => {
    if (!window.confirm(`Удалить кейс «${item.title}»?`)) return;
    try {
      await deleteDoc(doc(db, `users/${userId}/portfolio`, portfolioId));
      try {
        await deleteDoc(doc(db, "portfolioItems", portfolioId));
      } catch {
        /* optional */
      }
      onNavigate(isOwn ? "profile" : "public-profile", { userId });
    } catch {
      alert("Не удалось удалить. Проверьте права Firestore.");
    }
  };

  const startEdit = () => {
    setForm({
      title: item.title || "",
      text: item.text || "",
      link: item.link || "",
    });
    setNewFiles([]);
    setEditing(true);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setBusy(true);
    try {
      const attached: PortfolioFile[] = [];
      for (const file of newFiles) attached.push(await readFile(file));
      const rawFiles = attached.length > 0 ? attached : files;
      const { kept: keepFiles, dropped } = packFilesWithinBudget(rawFiles, MAX_PORTFOLIO_DOC_CHARS);
      if (dropped > 0) alert(`Часть файлов не поместилась в лимит размера (пропущено: ${dropped}).`);
      const payload = {
        title: form.title.trim(),
        text: form.text.trim(),
        link: form.link.trim(),
        file: null,
        files: keepFiles,
        status: "pending",
        rejectionComment: "",
        userId,
        updatedAt: new Date().toISOString(),
      };
      await updateDoc(doc(db, `users/${userId}/portfolio`, portfolioId), payload);
      try {
        await setDoc(
          doc(db, "portfolioItems", portfolioId),
          { ...payload, id: portfolioId, createdAt: item.createdAt || new Date().toISOString() },
          { merge: true }
        );
      } catch {
        /* optional mirror */
      }
      setEditing(false);
      setNewFiles([]);
      alert("Изменения сохранены. Кейс снова отправлен на модерацию.");
    } catch (err: any) {
      alert(err?.message || "Не удалось сохранить");
    } finally {
      setBusy(false);
    }
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    setNewFiles((prev) => {
      const room = MAX_FILES - prev.length;
      if (room <= 0) {
        alert(`Не больше ${MAX_FILES} файлов`);
        return prev;
      }
      return [...prev, ...incoming.slice(0, room)];
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <button
        type="button"
        onClick={() => onNavigate(isOwn ? "profile" : "public-profile", { userId })}
        className="flex items-center gap-2 mb-6 px-3 py-2 rounded-xl transition-all"
        style={{ color: "#0F172A", backgroundColor: "rgba(22,72,132,0.04)" }}
      >
        <ArrowLeft size={18} />
        <span style={{ fontSize: "0.88rem" }}>Назад</span>
      </button>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          {/* Галерея */}
          <div
            className="rounded-2xl overflow-hidden border border-border relative"
            style={{ backgroundColor: "#EEF2F8", aspectRatio: "16/10" }}
          >
            {current && isImage(current.name, current.data) ? (
              <img
                src={current.data}
                alt={current.name}
                className="w-full h-full object-contain cursor-zoom-in"
                onClick={() => setZoomed(true)}
              />
            ) : current ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                <span style={{ fontSize: "3rem" }}>{fileIcon(current.name)}</span>
                <span style={{ fontSize: "0.9rem", color: "#475569", fontWeight: 500 }}>{current.name}</span>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center" style={{ color: "#94A3B8" }}>
                Нет файлов
              </div>
            )}

            {files.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => (i - 1 + files.length) % files.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => (i + 1) % files.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}
                >
                  ›
                </button>
                <div
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg text-xs"
                  style={{ backgroundColor: "rgba(0,0,0,0.6)", color: "#fff" }}
                >
                  {currentIndex + 1} / {files.length}
                </div>
              </>
            )}
          </div>

          {files.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {files.map((fl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentIndex(i)}
                  className="shrink-0 w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center"
                  style={{
                    border: i === currentIndex ? "2px solid #3D63F5" : "1px solid #E2E8F0",
                    backgroundColor: "#F8FAFC",
                  }}
                  title={fl.name}
                >
                  {isImage(fl.name, fl.data) ? (
                    <img src={fl.data} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span style={{ fontSize: "1.2rem" }}>{fileIcon(fl.name)}</span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Инфо / редактирование */}
          <div className="rounded-2xl p-6 border border-border" style={{ backgroundColor: "#FFFFFF" }}>
            {editing ? (
              <form onSubmit={saveEdit} className="space-y-3">
                <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0F172A", marginBottom: 4 }}>
                  Редактирование кейса
                </h3>
                <p style={{ fontSize: "0.78rem", color: "#64748B" }}>
                  После сохранения кейс снова уйдёт на модерацию. Новые файлы заменят текущие; если не выбрать — останутся прежние.
                </p>
                <input
                  required
                  placeholder="Название"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  style={inputStyle}
                />
                <textarea
                  rows={4}
                  placeholder="Описание"
                  value={form.text}
                  onChange={(e) => setForm({ ...form, text: e.target.value })}
                  style={{ ...inputStyle, resize: "vertical" }}
                />
                <input
                  type="url"
                  placeholder="Ссылка (необязательно)"
                  value={form.link}
                  onChange={(e) => setForm({ ...form, link: e.target.value })}
                  style={inputStyle}
                />
                <div>
                  <p className="text-xs mb-2" style={{ color: "#475569" }}>
                    Новые файлы ({newFiles.length}/{MAX_FILES}), макс. {Math.round(MAX_FILE / 1024)} КБ
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {newFiles.map((fl, i) => (
                      <div
                        key={i}
                        className="relative w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center"
                        style={{ border: "1px solid #E2E8F0", backgroundColor: "#F8FAFC" }}
                      >
                        {isImage(fl.name) ? (
                          <img src={URL.createObjectURL(fl)} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span style={{ fontSize: "1.1rem" }}>{fileIcon(fl.name)}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setNewFiles((prev) => prev.filter((_, j) => j !== i))}
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full text-xs font-bold"
                          style={{ backgroundColor: "#c0392b", color: "#fff" }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {newFiles.length < MAX_FILES && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-16 h-16 rounded-xl flex items-center justify-center"
                        style={{ border: "1.5px dashed #94A3B8", backgroundColor: "#F8FAFC", color: "#3D63F5" }}
                      >
                        +
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.7z,.mp3,.mp4"
                    onChange={(e) => addFiles(e.target.files)}
                  />
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold"
                    style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", opacity: busy ? 0.7 : 1 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
                  >
                    {busy ? "Сохранение…" : "Сохранить"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-5 py-2.5 rounded-xl text-sm font-medium"
                    style={{ backgroundColor: "#F1F5F9", color: "#475569" }}
                  >
                    Отмена
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h1 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "1.5rem", color: "#0F172A", fontWeight: 700 }} data-no-i18n>
                    {item.title}
                  </h1>
                  {isOwn && (
                    <span
                      className="shrink-0 px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{ backgroundColor: st.bg, color: st.color }}
                    >
                      {st.text}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-4" style={{ color: "#475569", fontSize: "0.82rem" }}>
                  <Calendar size={14} />
                  <span>
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString("ru-RU") : "—"}
                  </span>
                </div>

                {item.status === "rejected" && item.rejectionComment && (
                  <div
                    className="mb-4 px-3 py-2 rounded-xl text-sm"
                    style={{ backgroundColor: "rgba(192,57,43,0.08)", color: "#c0392b" }}
                  >
                    Причина отклонения: <span data-no-i18n>{item.rejectionComment}</span>
                  </div>
                )}

                {item.text && (
                  <div className="mb-5 pb-5 border-b border-border">
                    <h3 style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0F172A", marginBottom: 8 }}>
                      Описание
                    </h3>
                    <p style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.7, whiteSpace: "pre-wrap" }} data-no-i18n>
                      {item.text}
                    </p>
                  </div>
                )}

                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
                    style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
                  >
                    <ExternalLink size={16} /> Открыть работу
                  </a>
                )}
              </>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {owner && (
            <div className="rounded-2xl p-5 border border-border" style={{ backgroundColor: "#FFFFFF" }}>
              <h3 style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0F172A", marginBottom: 12, letterSpacing: "0.05em" }}>
                ВЛАДЕЛЕЦ ПОРТФОЛИО
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("public-profile", { userId: owner.id })}
                className="w-full flex items-start gap-3 p-3 rounded-xl transition-all hover:bg-opacity-80 text-left"
                style={{ backgroundColor: "rgba(108,140,255,0.06)" }}
              >
                <div className="shrink-0">
                  {owner.avatar ? (
                    <img
                      src={owner.avatar}
                      alt=""
                      className="w-14 h-14 rounded-full object-cover border border-border"
                    />
                  ) : (
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.95rem", fontWeight: 600 }}
                    >
                      {`${owner.firstName || ""} ${owner.lastName || ""}`
                        .split(" ")
                        .map((w) => w[0])
                        .filter(Boolean)
                        .join("")
                        .slice(0, 2)
                        .toUpperCase() || "?"}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0F172A", marginBottom: 3 }} data-no-i18n>
                    {owner.firstName} {owner.lastName}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#475569" }}>
                    На сайте с{" "}
                    {owner.createdAt
                      ? new Date(owner.createdAt).toLocaleDateString("ru-RU", { month: "long", year: "numeric" })
                      : "—"}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#164884", marginTop: 4 }}>
                    {ownerListings.length} {getDeclension(ownerListings.length)}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#3D63F5", marginTop: 6, fontWeight: 500 }}>
                    Открыть профиль →
                  </div>
                </div>
              </button>
            </div>
          )}

          {isOwn && !editing && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={startEdit}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium"
                style={{ backgroundColor: "#EEF2FF", color: "#4338CA" }}
              >
                <Edit size={16} /> Редактировать
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium"
                style={{ backgroundColor: "#FFFFFF", color: "#c0392b", border: "1.5px solid #FECACA" }}
              >
                <Trash2 size={16} /> Удалить кейс
              </button>
            </div>
          )}
        </div>
      </div>

      {zoomed && current && isImage(current.name, current.data) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.9)" }}
          onClick={() => setZoomed(false)}
        >
          <img src={current.data} alt="" className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </div>
  );
}
