import { ArrowLeft } from "lucide-react";
import type { AppProps } from "../types";

export default function HowItWorksPage({ onNavigate }: AppProps) {
  const steps = [
    { n: 1, title: "Регистрация", text: "Создайте аккаунт: имя и email. Это займёт меньше минуты." },
    { n: 2, title: "Публикация", text: "Создайте заказ (ищете исполнителя) или услугу (предлагаете работу). Укажите категорию, цену или бюджет в BYN и срок." },
    { n: 3, title: "Поиск и отклик", text: "Ищите в каталоге по фильтрам, сохраняйте в избранное, пишите в чат прямо с карточки." },
    { n: 4, title: "Сделка онлайн", text: "Согласуйте детали в чате платформы, выполните работу удалённо и подтвердите результат." },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2 mb-6" style={{ color: "#3D63F5" }}>
        <ArrowLeft size={18} /> Назад
      </button>
      <h1 className="mb-8" style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.8rem", fontWeight: 700 }}>
        Как это работает
      </h1>
      <div className="space-y-4">
        {steps.map((s) => (
          <div
            key={s.n}
            className="p-5 rounded-2xl border"
            style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(22,72,132,0.04)" }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: "#3D63F5", color: "#fff", fontWeight: 700 }}
              >
                {s.n}
              </div>
              <h2 style={{ color: "#0F172A", fontWeight: 600 }}>{s.title}</h2>
            </div>
            <p style={{ color: "#64748B", lineHeight: 1.6 }}>{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
