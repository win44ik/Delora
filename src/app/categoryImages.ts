import design from "../assets/cat-design.png";
import it from "../assets/cat-it.png";
import text from "../assets/cat-text.png";
import traffic from "../assets/cat-traffic.png";
import social from "../assets/cat-social.png";
import av from "../assets/cat-av.png";
import business from "../assets/cat-business.png";
import all from "../assets/cat-all.png";

/** PNG-иконки категорий (главная + меню категорий) */
export const CATEGORY_IMAGES: Record<string, string> = {
  "Дизайн": design,
  "Разработка и IT": it,
  "Тексты и переводы": text,
  "SEO и трафик": traffic,
  "Соцсети и маркетинг": social,
  "Аудио, видео, съёмка": av,
  "Бизнес и жизнь": business,
};

export const CATEGORY_ALL_IMAGE = all;

export function categoryImage(category?: string | null): string {
  if (!category) return CATEGORY_ALL_IMAGE;
  return CATEGORY_IMAGES[category] || CATEGORY_ALL_IMAGE;
}
