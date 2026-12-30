import { useEffect, useState, useRef } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../services/firebase";
import { Edit, Trash2, Eye } from "lucide-react";

import { readFile, MAX_FILE_BYTES, MAX_PORTFOLIO_DOC_CHARS, packFilesWithinBudget } from "../utils/files";

export const MAX_FILE = MAX_FILE_BYTES;
export { readFile };
const box = "rounded-2xl border border-border bg-card p-5 space-y-3";
const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none";
const btn = "rounded-lg bg-primary px-4 py-2 text-sm text-white";
const fail = (e?: any) => {
  const code = e?.code || "";
  const msg = e?.message || "";
  if (code === "permission-denied" || /permission|insufficient/i.test(msg)) {
    alert("Нет прав на это действие. Убедитесь, что вы вошли в аккаунт и действуете от своего имени.");
  } else {
    alert(msg || "Не удалось выполнить действие. Попробуйте ещё раз.");
  }
};

function useDocs(path: string | null) {
  const [items, set] = useState<any[]>([]);
  useEffect(() => {
    set([]);
    if (path) return onSnapshot(collection(db, path), s => set(s.docs.map(d => ({ id: d.id, ...d.data() }))), () => set([]));
  }, [path]);
  return items;
}

export function ListingExtras({ listing, user }: { listing: any; user: any }) {
  const own = user?.id === listing.userId;
  const base = `listings/${listing.id}`;
  const typedCol = listing?.kind === "service" ? "services" : "orders";
  const typedBase = `${typedCol}/${listing.id}`;
  const files = useDocs(`${base}/files`);
  const all = useDocs(own ? `${base}/responses` : null);
  const [mine, setMine] = useState<any>(null);
  const [f, setF] = useState({ price: "", days: "", text: "" });
  useEffect(() => {
    if (!user || own) {
      setMine(null);
      return;
    }
    return onSnapshot(doc(db, `${base}/responses`, user.id), d => setMine(d.data() ?? null), () => setMine(null));
  }, [base, user?.id, own]);

  const upload = async (list: FileList | null) => {
    const input = list ? Array.from(list) : [];
    if (!input.length) return;
    try {
      for (const file of input) {
        const payload = await readFile(file);
        await addDoc(collection(db, `${base}/files`), payload);
        try { await addDoc(collection(db, `${typedBase}/files`), payload); } catch {}
      }
    } catch (e: any) { fail(e); }
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const payload = {
      ...f, userId: user.id, name: user.firstName || (user.email ? user.email.split("@")[0] : "Исполнитель"), status: "new", createdAt: new Date().toISOString(),
      listingId: listing.id, listingTitle: listing.title || "", listingOwnerId: listing.userId || "", listingKind: listing.kind || "order",
    };
    setDoc(doc(db, `${base}/responses`, user.id), payload).then(async () => {
      try { await setDoc(doc(db, `${typedBase}/responses`, user.id), payload, { merge: true }); } catch {}
      try { await setDoc(doc(db, "responses", `delora-resp-${listing.id}-${user.id}`), { id: `delora-resp-${listing.id}-${user.id}`, ...payload }, { merge: true }); } catch {}
      await addDoc(collection(db, "notifications"), {
        userId: listing.userId, type: "response", text: `Новый отклик на «${listing.title}»`, read: false, createdAt: new Date().toISOString(),
      });
    }).catch(fail);
  };
  const status: Record<string, string> = { new: "На рассмотрении", accepted: "Принят", declined: "Отклонён", funded: "Деньги зарезервированы", delivered: "Работа сдана", done: "Оплачено", dispute: "Арбитраж", refunded: "Деньги возвращены" };
  const move = (id: string, s: string) => {
    if (!user) return;
    updateDoc(doc(db, `${base}/responses`, id), { status: s }).catch(fail);
    updateDoc(doc(db, `${typedBase}/responses`, id), { status: s }).catch(() => {});
    setDoc(doc(db, "responses", `delora-resp-${listing.id}-${id}`), { status: s }, { merge: true } as any).catch(() => {});
  };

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
  const isImg = (name: string, data?: string) =>
    /\.(png|jpe?g|gif|webp|svg)$/i.test(name || "") ||
    (typeof data === "string" && data.startsWith("data:image"));

  return (
    <div className="space-y-4">
      {(own || files.length > 0) && (
        <section className={`${box}`} style={{ backgroundColor: "#FFFFFF", borderColor: "#D8DEE9" }}>
          <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
            <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0F172A", margin: 0 }}>
              Файлы к проекту {files.length > 0 && `(${files.length})`}
            </h3>
          </div>
          <div className="space-y-2">
            {files.map((x) => (
              <div
                key={x.id}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", border: "1px solid #E2E8F0" }}
              >
                <div
                  className="w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}
                >
                  {isImg(x.name, x.data) ? (
                    <img src={x.data} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span style={{ fontSize: "1.3rem" }}>{fileIcon(x.name)}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="truncate text-sm font-medium" style={{ color: "#0F172A" }}>
                    {x.name}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#64748B" }}>
                    {isImg(x.name, x.data) ? "Изображение" : "Файл"}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {x.data && (
                    <a
                      href={x.data}
                      download={x.name}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium"
                      style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
                    >
                      Скачать
                    </a>
                  )}
                  {own && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteDoc(doc(db, `${base}/files`, x.id)).catch(fail);
                        deleteDoc(doc(db, `${typedBase}/files`, x.id)).catch(() => {});
                      }}
                      className="px-3 py-2 rounded-xl text-sm font-medium"
                      style={{ backgroundColor: "#FFFFFF", color: "#c0392b", border: "1.5px solid #FECACA" }}
                    >
                      Удалить
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {own && (
            <label
              className="mt-3 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer"
              style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
            >
              + Добавить файлы
              <input
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.7z,.mp3,.mp4,.webm"
                onChange={(e) => upload(e.target.files)}
                className="hidden"
              />
            </label>
          )}
        </section>
      )}
      {user && (
        <section className={box}>
          <h3>{own ? `Отклики (${all.length})` : "Откликнуться"}</h3>
          {own && all.length === 0 && <p className="text-sm text-muted-foreground">Откликов пока нет.</p>}
          {own && all.map(r => (
            <div key={r.id} className="border-t border-border pt-3 text-sm space-y-1">
              <b data-no-i18n>{r.name}</b>: {r.price} BYN, {r.days} дн.
              <p className="text-muted-foreground whitespace-pre-wrap" data-no-i18n>{r.text}</p>
              <div className="flex gap-2 items-center">
                <span>{status[r.status]}</span>
                <Deal status={r.status} steps={{
                  new: [["accepted", "Принять"], ["declined", "Отклонить"]],
                  accepted: [["funded", "Зарезервировать оплату (демо)"]],
                  funded: [["dispute", "Открыть спор"]],
                  delivered: [["done", "Принять работу и оплатить"], ["dispute", "Открыть спор"]],
                  dispute: [["done", "Демо-арбитраж: исполнителю"], ["refunded", "Демо-арбитраж: вернуть мне"]],
                }} go={s => move(r.id, s)} />
              </div>
            </div>
          ))}
          {!own && mine && <p className="text-sm">Ваш отклик: {mine.price} BYN, {mine.days} дн. {status[mine.status]}.</p>}
          {!own && mine && <Deal status={mine.status} steps={{ funded: [["delivered", "Сдать работу"]] }} go={s => move(user.id, s)} />}
          {!own && !mine && !user && (
            <div className="rounded-xl border border-border p-4 text-sm" style={{ backgroundColor: "#F8FAFC", color: "#475569" }}>
              Войдите в аккаунт, чтобы откликнуться на это объявление.
            </div>
          )}
          {!own && !mine && user && (
            <form onSubmit={send} className="space-y-2">
              <div className="flex gap-2">
                <input required type="number" min="1" placeholder="Цена, BYN" className={field} value={f.price} onChange={e => setF({ ...f, price: e.target.value })} />
                <input required type="number" min="1" placeholder="Срок, дней" className={field} value={f.days} onChange={e => setF({ ...f, days: e.target.value })} />
              </div>
              <textarea required maxLength={2000} rows={4} placeholder="Расскажите, как выполните задачу" className={field} value={f.text} onChange={e => setF({ ...f, text: e.target.value })} />
              <button className={btn}>Отправить отклик</button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}

function Deal({ status, steps, go }: { status: string; steps: Record<string, string[][]>; go: (s: string) => void }) {
  return <>{(steps[status] ?? []).map(([s, label]) => (
    <button key={s} className={btn} onClick={() => confirm(`${label}? Это имитация, настоящие деньги не списываются.`) && go(s)}>{label}</button>
  ))}</>;
}

export function Portfolio({
  userId,
  own,
  onNavigate,
}: {
  userId?: string;
  own?: boolean;
  onNavigate?: (page: any, options?: any) => void;
}) {
  const path = userId ? `users/${userId}/portfolio` : null;
  const items = useDocs(path);
  const [f, setF] = useState({ title: "", text: "", link: "" });
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_FILES = 7;
  const PER_PAGE = 5;

  // Публично — только одобренные; владелец видит все статусы
  const visible = own
    ? items
    : items.filter((x) => !x.status || x.status === "approved");

  const totalPages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
  const pageSafe = Math.min(page, totalPages);
  const paginated = visible.slice((pageSafe - 1) * PER_PAGE, pageSafe * PER_PAGE);

  if (!path || (!own && !visible.length)) return null;

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    setFiles((prev) => {
      const room = MAX_FILES - prev.length;
      if (room <= 0) {
        alert(`Можно прикрепить не больше ${MAX_FILES} файлов`);
        return prev;
      }
      const next = [...prev, ...incoming.slice(0, room)];
      if (incoming.length > room) alert(`Добавлено ${room} из ${incoming.length}. Лимит — ${MAX_FILES} файлов.`);
      return next;
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const startEdit = (x: any) => {
    setEditingId(x.id);
    setF({
      title: x.title || "",
      text: x.text || "",
      link: x.link || "",
    });
    setFiles([]);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setF({ title: "", text: "", link: "" });
    setFiles([]);
  };

  const add = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!f.title.trim()) return;
    if (!userId) return;
    setBusy(true);
    try {
      const attached = [];
      for (const file of files) attached.push(await readFile(file));
      if (editingId) {
        const existing = items.find((it) => it.id === editingId);
        const rawFiles =
          attached.length > 0
            ? attached
            : Array.isArray(existing?.files) && existing.files.length
              ? existing.files
              : existing?.file
                ? [existing.file]
                : [];
        const { kept: keepFiles, dropped } = packFilesWithinBudget(rawFiles, MAX_PORTFOLIO_DOC_CHARS);
        if (dropped > 0) {
          alert(`В кейс вошло не все файлы: суммарный размер ограничен. Пропущено файлов: ${dropped}.`);
        }
        const payload = {
          title: f.title.trim(),
          text: f.text.trim(),
          link: f.link.trim(),
          file: null,
          files: keepFiles,
          status: "pending",
          rejectionComment: "",
          userId,
          updatedAt: new Date().toISOString(),
        };
        await updateDoc(doc(db, path!, editingId), payload);
        try {
          await setDoc(
            doc(db, "portfolioItems", editingId),
            { ...payload, id: editingId, createdAt: existing?.createdAt || new Date().toISOString() },
            { merge: true }
          );
        } catch (mirrorErr) {
          console.warn("portfolioItems mirror", mirrorErr);
        }
        try {
          await setDoc(
            doc(db, "portfolios", editingId),
            { ...payload, id: editingId, createdAt: existing?.createdAt || new Date().toISOString() },
            { merge: true }
          );
        } catch (mirrorErr) {
          console.warn("portfolios mirror", mirrorErr);
        }
        cancelEdit();
        alert("Изменения сохранены. Кейс снова отправлен на модерацию.");
      } else {
        const { kept: fitFiles, dropped } = packFilesWithinBudget(attached, MAX_PORTFOLIO_DOC_CHARS);
        if (dropped > 0) {
          alert(`В кейс вошло не все файлы: суммарный размер ограничен. Пропущено файлов: ${dropped}.`);
        }
        const payload = {
          title: f.title.trim(),
          text: f.text.trim(),
          link: f.link.trim(),
          file: null,
          files: fitFiles,
          status: "pending" as const,
          rejectionComment: "",
          userId,
          createdAt: new Date().toISOString(),
        };
        const created = await addDoc(collection(db, path!), payload);
        try {
          await setDoc(doc(db, "portfolioItems", created.id), {
            ...payload,
            id: created.id,
          });
        } catch (mirrorErr) {
          console.warn("portfolioItems mirror", mirrorErr);
        }
        try {
          await setDoc(doc(db, "portfolios", created.id), {
            ...payload,
            id: created.id,
          });
        } catch (mirrorErr) {
          console.warn("portfolios mirror", mirrorErr);
        }
        setF({ title: "", text: "", link: "" });
        setFiles([]);
        setPage(1);
        alert("Кейс отправлен на модерацию. После проверки он появится в портфолио.");
      }
    } catch (err: any) {
      const code = err?.code || "";
      const msg = err?.message || String(err);
      if (code === "permission-denied" || /permission|insufficient/i.test(msg)) {
        alert(
          "Нет прав на запись портфолио. Убедитесь, что вы вошли в аккаунт и редактируете своё портфолио."
        );
      } else {
        alert(msg);
      }
    } finally {
      setBusy(false);
    }
  };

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

  const statusBadge = (status?: string) => {
    if (status === "pending") return { text: "На модерации", color: "#B45309", bg: "#FEF3C7" };
    if (status === "rejected") return { text: "Отклонено", color: "#c0392b", bg: "rgba(192,57,43,0.1)" };
    return { text: "Опубликовано", color: "#15803D", bg: "#DCFCE7" };
  };

  const coverOf = (x: any) => {
    const list: { name: string; data: string }[] =
      Array.isArray(x.files) && x.files.length ? x.files : x.file ? [x.file] : [];
    const img = list.find((fl) => isImage(fl.name, fl.data));
    return img?.data || null;
  };

  const filesCount = (x: any) => {
    if (Array.isArray(x.files) && x.files.length) return x.files.length;
    if (x.file) return 1;
    return 0;
  };

  const openItem = (x: any) => {
    if (onNavigate && userId) onNavigate("portfolio-detail", { portfolioId: x.id, userId });
  };

  const deleteItem = async (x: any) => {
    if (!window.confirm(`Удалить кейс «${x.title}»?`)) return;
    try {
      await deleteDoc(doc(db, path!, x.id));
      try {
        await deleteDoc(doc(db, "portfolioItems", x.id));
      } catch {
        /* optional mirror */
      }
      try {
        await deleteDoc(doc(db, "portfolios", x.id));
      } catch {
        /* optional mirror */
      }
    } catch {
      fail();
    }
  };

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

  const primaryBtn: React.CSSProperties = {
    backgroundColor: "#3D63F5",
    color: "#FFFFFF",
    fontWeight: 600,
    fontSize: "0.9rem",
    borderRadius: 12,
    padding: "11px 20px",
    border: "none",
    cursor: "pointer",
    backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
  };

  const Pagination = () =>
    totalPages > 1 ? (
      <div className="flex justify-center items-center gap-2 mt-4">
        <button
          type="button"
          disabled={pageSafe <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="px-3 py-1.5 rounded-xl text-sm border disabled:opacity-40"
          style={{ backgroundColor: "#FFFFFF", color: "#0F172A", borderColor: "#E2E8F0" }}
        >
          Назад
        </button>
        <span style={{ fontSize: "0.85rem", color: "#64748B" }}>
          {pageSafe} / {totalPages}
        </span>
        <button
          type="button"
          disabled={pageSafe >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="px-3 py-1.5 rounded-xl text-sm border disabled:opacity-40"
          style={{ backgroundColor: "#FFFFFF", color: "#0F172A", borderColor: "#E2E8F0" }}
        >
          Вперёд
        </button>
      </div>
    ) : null;

  return (
    <section className="my-6">
      <div className="mb-4">
        <h3 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "1.15rem", fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>
          Портфолио
        </h3>
        <p style={{ fontSize: "0.83rem", color: "#475569" }}>
          {own
            ? `Работы и файлы (до ${MAX_FILES} на кейс). Новые кейсы проходят модерацию.`
            : "Работы исполнителя"}
          {visible.length > 0 && (
            <span style={{ color: "#94A3B8" }}> · {visible.length}</span>
          )}
        </p>
      </div>

      {visible.length > 0 && (
        <div className="space-y-3 mb-6">
          {paginated.map((x) => {
            const st = statusBadge(x.status);
            const cover = coverOf(x);
            const nFiles = filesCount(x);
            return (
              <article
                key={x.id}
                className="rounded-2xl p-4 flex gap-4 items-stretch"
                style={{ backgroundColor: "#FFFFFF", border: "1px solid #E8EEF7", boxShadow: "0 2px 12px rgba(22,72,132,0.04)" }}
              >
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: "#F1F5F9" }}
                  onClick={() => openItem(x)}
                >
                  {cover ? (
                    <img src={cover} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span style={{ fontSize: "1.5rem" }}>{nFiles ? fileIcon((x.files?.[0] || x.file)?.name || "") : "📎"}</span>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 cursor-pointer" onClick={() => openItem(x)}>
                      <h3 className="font-semibold text-[0.95rem] truncate" style={{ color: "#0F172A" }} data-no-i18n>
                        {x.title}
                      </h3>
                      <p className="text-sm mt-0.5 line-clamp-1" style={{ color: "#64748B" }} data-no-i18n>
                        {x.text || "—"}
                      </p>
                    </div>
                    {own && (
                      <span
                        className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap"
                        style={{ backgroundColor: st.bg, color: st.color }}
                      >
                        {st.text}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs" style={{ color: "#94A3B8" }}>
                    <span className="px-2 py-0.5 rounded-md" style={{ backgroundColor: "#F1F5F9", color: "#475569" }}>
                      Портфолио
                    </span>
                    {nFiles > 0 && (
                      <span>
                        {nFiles} файл{nFiles === 1 ? "" : nFiles < 5 ? "а" : "ов"}
                      </span>
                    )}
                    {x.createdAt && (
                      <span>{new Date(x.createdAt).toLocaleDateString("ru-RU")}</span>
                    )}
                  </div>

                  {own && x.status === "rejected" && x.rejectionComment && (
                    <p className="text-xs mt-1" style={{ color: "#c0392b" }}>
                      Причина: <span data-no-i18n>{x.rejectionComment}</span>
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 mt-auto pt-3">
                    <button
                      type="button"
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: "#EEF2FF", color: "#4338CA" }}
                      onClick={() => openItem(x)}
                    >
                      <Eye size={12} /> Смотреть
                    </button>
                    {own && (
                      <>
                        <button
                          type="button"
                          className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                          style={{ backgroundColor: "#EEF2FF", color: "#4338CA" }}
                          onClick={() => startEdit(x)}
                        >
                          <Edit size={12} /> Редактировать
                        </button>
                        <button
                          type="button"
                          className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                          style={{ backgroundColor: "rgba(192,57,43,0.08)", color: "#c0392b" }}
                          onClick={() => deleteItem(x)}
                        >
                          <Trash2 size={12} /> Удалить
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          <Pagination />
        </div>
      )}

      {own && visible.length === 0 && (
        <div
          className="rounded-2xl p-8 text-center mb-6"
          style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}
        >
          <p style={{ color: "#0F172A", fontWeight: 600, marginBottom: 6 }}>Портфолио пусто</p>
          <p style={{ color: "#64748B", fontSize: "0.85rem" }}>Добавьте первый кейс ниже — он уйдёт на модерацию.</p>
        </div>
      )}

      {own && (
        <div
          ref={formRef}
          className="rounded-2xl p-5 border border-border space-y-4"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <div className="flex items-center justify-between gap-2">
            <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "#0F172A", letterSpacing: "0.05em", margin: 0 }}>
              {editingId ? "РЕДАКТИРОВАТЬ КЕЙС" : "НОВЫЙ КЕЙС"}
            </p>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="text-xs px-3 py-1.5 rounded-full"
                style={{ backgroundColor: "#F1F5F9", color: "#64748B", border: "none", cursor: "pointer" }}
              >
                Отмена
              </button>
            )}
          </div>
          {editingId && (
            <p style={{ fontSize: "0.78rem", color: "#64748B", margin: 0 }}>
              Новые файлы заменят текущие. Если не выбрать файлы — останутся прежние. После сохранения кейс снова уйдёт на модерацию.
            </p>
          )}
          <form onSubmit={add} className="space-y-3">
            <input
              required
              placeholder="Название работы"
              style={inputStyle}
              value={f.title}
              onChange={(e) => setF({ ...f, title: e.target.value })}
            />
            <textarea
              placeholder="Описание / что сделали"
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
              value={f.text}
              onChange={(e) => setF({ ...f, text: e.target.value })}
            />
            <input
              type="url"
              placeholder="Ссылка на работу (необязательно)"
              style={inputStyle}
              value={f.link}
              onChange={(e) => setF({ ...f, link: e.target.value })}
            />

            <div>
              <p className="text-xs mb-2" style={{ color: "#475569" }}>
                Файлы ({files.length}/{MAX_FILES})
              </p>
              <div className="flex flex-wrap gap-2">
                {files.map((fl, i) => {
                  const url = isImage(fl.name) ? URL.createObjectURL(fl) : null;
                  return (
                    <div
                      key={`${fl.name}-${i}`}
                      className="relative w-20 h-20 rounded-xl overflow-hidden flex flex-col items-center justify-center"
                      style={{ border: "1px solid #E2E8F0", backgroundColor: "#F8FAFC" }}
                    >
                      {url ? (
                        <img src={url} alt={fl.name} className="w-full h-full object-cover" />
                      ) : (
                        <>
                          <span style={{ fontSize: "1.25rem" }}>{fileIcon(fl.name)}</span>
                          <span className="text-[9px] px-1 truncate w-full text-center" style={{ color: "#64748B" }} data-no-i18n>
                            {fl.name}
                          </span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ backgroundColor: "#c0392b", color: "#fff", lineHeight: 1 }}
                        aria-label="Удалить файл"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}

                {files.length < MAX_FILES && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 rounded-xl flex flex-col items-center justify-center gap-0.5"
                    style={{
                      border: "1.5px dashed #94A3B8",
                      backgroundColor: "#F8FAFC",
                      color: "#3D63F5",
                    }}
                    aria-label="Добавить файл"
                  >
                    <span style={{ fontSize: "1.5rem", lineHeight: 1, fontWeight: 300 }}>+</span>
                    <span className="text-[10px]">файл</span>
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf,.odt,.ods,.odp,.zip,.rar,.7z,.csv,.mp3,.wav,.mp4,.webm,.mov"
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
              />
            </div>

            <button type="submit" disabled={busy} style={{ ...primaryBtn, opacity: busy ? 0.7 : 1, width: "100%" }}>
              {busy ? "Сохранение…" : editingId ? "Сохранить и отправить на модерацию" : "Отправить на модерацию"}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
