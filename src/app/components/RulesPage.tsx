import { ArrowLeft } from "lucide-react";
import type { AppProps } from "../types";
import { BRAND } from "../constants";

export default function RulesPage({ onNavigate }: AppProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2 mb-6" style={{ color: "#3D63F5" }}>
        <ArrowLeft size={18} /> Назад
      </button>
      <h1 className="mb-6" style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.8rem", fontWeight: 700 }}>
        Правила сайта
      </h1>
      <div className="space-y-4" style={{ color: "#64748B", lineHeight: 1.7 }}>
        <p><strong style={{ color: "#0F172A" }}>1. Назначение.</strong> {BRAND} — онлайн-площадка для размещения заказов и услуг фриланса в Беларуси. Расчёты указываются в BYN.</p>
        <p><strong style={{ color: "#0F172A" }}>2. Аккаунт.</strong> Один пользователь — один аккаунт. Запрещены накрутки, боты и передача аккаунта третьим лицам.</p>
        <p><strong style={{ color: "#0F172A" }}>3. Публикации.</strong> Размещайте только реальные заказы и услуги. Запрещены спам, мошенничество и контент вне закона.</p>
        <p><strong style={{ color: "#0F172A" }}>4. Общение.</strong> Рекомендуем вести переговоры в чате платформы. Не запрашивайте пароли, коды 2FA и доступ к чужим кабинетам.</p>
        <p><strong style={{ color: "#0F172A" }}>5. Сделки.</strong> Условия (объём, срок, сумма в BYN) согласуйте до начала работы. Проверяйте результат до оплаты.</p>
        <p><strong style={{ color: "#0F172A" }}>6. Модерация.</strong> Администрация может отклонять публикации и ограничивать доступ при нарушении правил.</p>
      </div>
    </div>
  );
}
