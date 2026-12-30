import type { Lang } from "./translations";

/** Русские названия как в Firestore / constants */
export const CATEGORY_LABELS: Record<string, { ru: string; by: string }> = {
  "Дизайн": { ru: "Дизайн", by: "Дызайн" },
  "Разработка и IT": { ru: "Разработка и IT", by: "Распрацоўка і IT" },
  "Тексты и переводы": { ru: "Тексты и переводы", by: "Тэксты і пераклады" },
  "SEO и трафик": { ru: "SEO и трафик", by: "SEO і трафік" },
  "Соцсети и маркетинг": { ru: "Соцсети и маркетинг", by: "Сацсеткі і маркетынг" },
  "Аудио, видео, съёмка": { ru: "Аудио, видео, съёмка", by: "Аўдыё, відэа, здымка" },
  "Бизнес и жизнь": { ru: "Бизнес и жизнь", by: "Бізнес і жыццё" },
};

export function translateCategory(name: string | null | undefined, lang: Lang): string {
  if (!name) return "";
  const row = CATEGORY_LABELS[name];
  if (!row) return name;
  return lang === "by" ? row.by : row.ru;
}
