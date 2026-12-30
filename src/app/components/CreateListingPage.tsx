import { readFile, MAX_FILE } from "./Freelance";
import { useState, useRef } from "react";
import { X, Image } from "lucide-react";
import type { AppProps } from "../types";
import { CATEGORIES, UNITS, LISTING_KINDS, CATEGORY_TREE } from "../constants";
import { useLang } from "../i18n";

const MAX_ATTACH = 7;

export default function CreateListingPage({ currentUser, onAddListing, onNavigate }: AppProps) {
  const { t } = useLang();

  const [form, setForm] = useState({
    title: "",
    category: CATEGORIES[0],
    subcategory: "",
    description: "",
    price: "",
    byAgreement: false,
    quantity: "1",
    unit: UNITS[0],
    days: "",
    city: "",
    kind: "service" as "order" | "service",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof form, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }));

  const isImageFile = (file: File) =>
    file.type.startsWith("image/") || /\.(png|jpe?g|gif|webp|heic|heif|svg)$/i.test(file.name);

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

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    setFiles((prev) => {
      const room = MAX_ATTACH - prev.length;
      if (room <= 0) {
        alert(`Можно прикрепить не больше ${MAX_ATTACH} файлов`);
        return prev;
      }
      const valid = incoming.filter((f) => {
        const image = f.type.startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|bmp|heic|heif)$/i.test(f.name);
        if (!image && f.size > MAX_FILE) {
          alert(`Файл «${f.name}» больше ${Math.round(MAX_FILE / 1024)} КБ. Изображения сжимаются автоматически.`);
          return false;
        }
        return true;
      });
      const next = [...prev, ...valid.slice(0, room)];
      if (valid.length > room) alert(`Добавлено ${room} из ${valid.length}. Лимит — ${MAX_ATTACH} файлов.`);
      return next;
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Введите заголовок.";
    if (!form.price.trim() && !form.byAgreement)
      e.price = "Укажите цену или бюджет в BYN, либо отметьте «Договорная».";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!currentUser) return;
    setIsSubmitting(true);
    try {
      const attached = await Promise.all(files.map(readFile));
      // Первые изображения идут в photos (для обложки/превью в каталоге)
      const photos = attached
        .filter((f) => isImageFile({ name: f.name, type: "" } as File) || f.data.startsWith("data:image"))
        .map((f) => f.data);

      const listingData: any = {
        title: form.title.trim(),
        category: form.category,
        subcategory: form.subcategory || "",
        description: form.description.trim(),
        price: form.price.trim(),
        byAgreement: form.byAgreement,
        quantity: form.quantity || "1",
        unit: form.unit || UNITS[0],
        days: form.days,
        city: form.city || "",
        kind: form.kind,
        photos,
      };

      await onAddListing(listingData, attached);
      onNavigate("profile");
    } catch (error: any) {
      console.error(error);
      alert(error?.message || "Ошибка при создании заказа/услуги");
    } finally {
      setIsSubmitting(false);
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
  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#0F172A",
    marginBottom: 6,
  };
  const errStyle: React.CSSProperties = {
    fontSize: "0.73rem",
    color: "#c0392b",
    marginTop: 4,
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h2
        style={{
          fontFamily: "'Manrope', sans-serif",
          color: "#0F172A",
          fontSize: "1.3rem",
          marginBottom: 6,
        }}
      >
        Создать заказ или услугу
      </h2>
      <p style={{ fontSize: "0.83rem", color: "#475569", marginBottom: 28, lineHeight: 1.6 }}>
        После публикации заявка пройдёт модерацию и появится в каталоге Delora.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Основная информация */}
        <div
          className="rounded-2xl p-5 border border-border space-y-4"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <p
            style={{
              fontSize: "0.8rem",
              fontWeight: 600,
              color: "#0F172A",
              letterSpacing: "0.05em",
            }}
          >
            ОСНОВНАЯ ИНФОРМАЦИЯ
          </p>

          <div>
            <label style={labelStyle}>
              Название <span style={{ color: "#164884" }}>*</span>
            </label>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Например: Лендинг на React или Нужен логотип"
              maxLength={100}
              style={{ ...inputStyle, borderColor: errors.title ? "#c0392b" : "#D8DEE9" }}
            />
            <div className="text-right text-xs mt-1" style={{ color: "#6B7283" }}>
              {form.title.length}/100
            </div>
            {errors.title && <p style={errStyle}>{errors.title}</p>}
          </div>

          <div>
            <label style={labelStyle}>
              Категория <span style={{ color: "#164884" }}>*</span>
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value, subcategory: "" }))}
              style={{ ...inputStyle, backgroundColor: "#FFFFFF" }}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Подкатегория</label>
            <select
              value={form.subcategory}
              onChange={(e) => set("subcategory", e.target.value)}
              style={{ ...inputStyle, backgroundColor: "#FFFFFF" }}
            >
              <option value="">—</option>
              {(CATEGORY_TREE[form.category] ?? []).map((g) => (
                <optgroup key={g.name} label={g.name}>
                  <option value={g.name}>{g.name}</option>
                  {g.items.map((item) => (
                    <option key={item} value={`${g.name}::${item}`}>
                      {item}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>
              Описание <span style={{ color: "#164884" }}>*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Подробно опишите..."
              rows={5}
              maxLength={5000}
              style={{ ...inputStyle, borderColor: errors.description ? "#c0392b" : "#D8DEE9" }}
            />
            <div className="text-right text-xs mt-1" style={{ color: "#6B7283" }}>
              {form.description.length}/5000
            </div>
            {errors.description && <p style={errStyle}>{errors.description}</p>}
          </div>
        </div>

        {/* Тип и цена */}
        <div
          className="rounded-2xl p-5 border border-border space-y-4"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <p
            style={{
              fontSize: "0.8rem",
              fontWeight: 600,
              color: "#0F172A",
              letterSpacing: "0.05em",
            }}
          >
            ТИП И ЦЕНА (BYN)
          </p>
          <div>
            <label style={labelStyle}>
              Тип публикации <span style={{ color: "#164884" }}>*</span>
            </label>
            <div className="flex gap-3">
              {LISTING_KINDS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => set("kind", k.id)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{
                    backgroundColor: form.kind === k.id ? "#3D63F5" : "#F1F5F9",
                    color: form.kind === k.id ? "#FFFFFF" : "#0F172A",
                    border: form.kind === k.id ? "none" : "1.5px solid #D8DEE9",
                    backgroundImage: (form.kind === k.id) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                  }}
                >
                  {k.label}
                </button>
              ))}
            </div>
            <p style={{ fontSize: "0.72rem", color: "#475569", marginTop: 6 }}>
              {form.kind === "order" ? t("kindOrderHint") : t("kindServiceHint")}
            </p>
          </div>
          <div className="flex flex-col gap-2 mb-2">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="byAgreement"
                checked={form.byAgreement}
                onChange={(e) => set("byAgreement", e.target.checked)}
                style={{ width: 16, height: 16, accentColor: "#164884" }}
              />
              <label
                htmlFor="byAgreement"
                style={{ fontSize: "0.85rem", color: "#0F172A", cursor: "pointer" }}
              >
                Договорная цена
              </label>
            </div>
          </div>
          {!form.byAgreement && (
            <div>
              <label style={labelStyle}>
                {form.kind === "order" ? t("budget") + ", BYN" : t("price") + ", BYN"}{" "}
                <span style={{ color: "#164884" }}>*</span>
              </label>
              <input
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="Например: 150"
                inputMode="decimal"
                style={{ ...inputStyle, borderColor: errors.price ? "#c0392b" : "#D8DEE9" }}
              />
              {errors.price && <p style={errStyle}>{errors.price}</p>}
            </div>
          )}
        </div>

        {/* Срок */}
        <div
          className="rounded-2xl p-5 border border-border space-y-3"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <label style={labelStyle}>Срок выполнения, дней</label>
          <input
            type="number"
            min="1"
            value={form.days}
            onChange={(e) => set("days", e.target.value)}
            style={inputStyle}
            placeholder="Например: 7"
          />
        </div>

        {/* Файлы — как в портфолио */}
        <div
          className="rounded-2xl p-5 border border-border space-y-4"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <p
            style={{
              fontSize: "0.8rem",
              fontWeight: 600,
              color: "#0F172A",
              letterSpacing: "0.05em",
            }}
          >
            ФАЙЛЫ И ОБЛОЖКИ{" "}
            <span style={{ fontWeight: 400, color: "#475569" }}>
              (до {MAX_ATTACH})
            </span>
          </p>
          <p style={{ fontSize: "0.72rem", color: "#475569", marginTop: -8 }}>
            ТЗ, макеты, изображения, PDF, DOCX, ZIP и др. Первое изображение станет обложкой.
            Каждый файл — до 700 КБ.
          </p>

          <div className="flex flex-wrap gap-2">
            {files.map((fl, i) => {
              const url = isImageFile(fl) ? URL.createObjectURL(fl) : null;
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
                      <span
                        className="text-[9px] px-1 truncate w-full text-center"
                        style={{ color: "#64748B" }}
                       data-no-i18n>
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

            {files.length < MAX_ATTACH && (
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

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex-1 py-3 rounded-xl border border-border"
            style={{ color: "#0F172A", fontSize: "0.9rem" }}
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-2 px-8 py-3 rounded-xl"
            style={{
              backgroundColor: "#3D63F5",
              color: "#FFFFFF",
              fontWeight: 600,
              fontSize: "0.9rem",
              flex: 2,
              backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
            }}
          >
            {isSubmitting ? "Публикация..." : t("publish")}
          </button>
        </div>
      </form>
    </div>
  );
}
