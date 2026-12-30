import { ArrowLeft } from "lucide-react";
import type { AppProps } from "../types";
import { BRAND } from "../constants";

export default function DataProcessingPage({ onNavigate }: AppProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2 mb-6" style={{ color: "#3D63F5" }}>
        <ArrowLeft size={18} /> Назад
      </button>
      <h1 className="mb-6" style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.8rem", fontWeight: 700 }}>
        Обработка данных
      </h1>
      <div className="space-y-4 text-sm" style={{ color: "#64748B", lineHeight: 1.75 }}>
        <p>
          {BRAND} обрабатывает персональные данные пользователей для работы онлайн фриланс-биржи: аккаунты, каталог заказов и услуг, чат, избранное, модерация и поддержка.
        </p>
        <p><strong style={{ color: "#0F172A" }}>Категории данных:</strong> идентификационные (имя, email), данные профиля, содержание публикаций, переписка, технические журналы.</p>
        <p><strong style={{ color: "#0F172A" }}>Цели:</strong> предоставление функций сервиса, безопасность, разбор жалоб, уведомления о статусе публикаций и сообщениях.</p>
        <p><strong style={{ color: "#0F172A" }}>Основание:</strong> согласие при регистрации и необходимость исполнения пользовательского соглашения.</p>
        <p>По вопросам обработки данных обратитесь в поддержку {BRAND}.</p>
      </div>
    </div>
  );
}
