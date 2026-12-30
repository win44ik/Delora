import { ArrowLeft } from "lucide-react";
import type { AppProps } from "../types";

export default function ListingRulesPage({ onNavigate }: AppProps) {
  const allowed = [
    "Только законные онлайн-услуги и заказы (дизайн, IT, тексты, маркетинг и т.д.)",
    "Честная цена или бюджет в BYN и реальный срок выполнения",
    "Понятное описание: что входит в работу, что нужно от второй стороны",
    "Корректные фото и портфолио без чужих материалов без разрешения",
  ];
  const forbidden = [
    "Спам, дубли одного и того же заказа/услуги",
    "Мошенничество, обман, запрос предоплаты без договорённости в чате",
    "Офлайн-объявления «встреч на улице» и купля-продажа товаров как на барахолке",
    "Запрещённый контент и услуги вне закона",
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2 mb-6" style={{ color: "#3D63F5" }}>
        <ArrowLeft size={18} /> Назад
      </button>
      <h1 className="mb-4" style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.8rem", fontWeight: 700 }}>
        Правила размещения
      </h1>
      <p className="mb-8" style={{ color: "#64748B", lineHeight: 1.6 }}>
        Публикации проходят модерацию. Соблюдайте правила, чтобы заказ или услуга быстрее появились в каталоге.
      </p>

      <h2 className="mb-3" style={{ color: "#0F172A", fontWeight: 600 }}>Что можно</h2>
      <ul className="space-y-2 mb-8">
        {allowed.map((t) => (
          <li key={t} className="p-3 rounded-xl border" style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(22,72,132,0.04)", color: "#64748B" }}>
            {t}
          </li>
        ))}
      </ul>

      <h2 className="mb-3" style={{ color: "#0F172A", fontWeight: 600 }}>Что нельзя</h2>
      <ul className="space-y-2 mb-8">
        {forbidden.map((t) => (
          <li key={t} className="p-3 rounded-xl border" style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(22,72,132,0.04)", color: "#64748B" }}>
            {t}
          </li>
        ))}
      </ul>

      <div className="p-4 rounded-xl border" style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(61,99,245,0.35)", color: "#64748B", lineHeight: 1.6 }}>
        <p>1. После отправки публикация уходит на проверку.</p>
        <p>2. При одобрении она появляется в каталоге, вы получаете уведомление.</p>
        <p>3. При отклонении приходит причина — можно исправить и отправить снова.</p>
      </div>
    </div>
  );
}
