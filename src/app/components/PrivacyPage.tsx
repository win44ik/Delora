import { ArrowLeft } from "lucide-react";
import type { AppProps } from "../types";
import { BRAND } from "../constants";

export default function PrivacyPage({ onNavigate }: AppProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2 mb-6" style={{ color: "#3D63F5" }}>
        <ArrowLeft size={18} /> Назад
      </button>
      <h1 className="mb-6" style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.8rem", fontWeight: 700 }}>
        Политика конфиденциальности
      </h1>
      <div className="space-y-4 text-sm" style={{ color: "#64748B", lineHeight: 1.75 }}>
        <p><strong style={{ color: "#0F172A" }}>1. Какие данные собираем</strong><br />
          Имя, email, данные профиля, содержание заказов и услуг, сообщения в чате, технические данные (логи, устройство) — в объёме, нужном для работы сервиса.
        </p>
        <p><strong style={{ color: "#0F172A" }}>2. Для чего используем</strong><br />
          Регистрация и вход, публикация заказов/услуг, чат, уведомления, модерация, безопасность и улучшение {BRAND}.
        </p>
        <p><strong style={{ color: "#0F172A" }}>3. Кому доступны данные</strong><br />
          Публичный профиль и опубликованные заказы/услуги видны другим пользователям. Личные сообщения — участникам переписки и модерации при разборе жалоб.
        </p>
        <p><strong style={{ color: "#0F172A" }}>4. Хранение и защита</strong><br />
          Применяем организационные и технические меры защиты. Срок хранения — пока нужен для работы аккаунта и требований закона.
        </p>
        <p><strong style={{ color: "#0F172A" }}>5. Ваши права</strong><br />
          Вы можете запросить исправление данных, удаление аккаунта и уточнить порядок обработки через поддержку.
        </p>
      </div>
    </div>
  );
}
