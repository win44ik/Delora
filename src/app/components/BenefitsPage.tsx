import { ArrowLeft, Wifi, Coins, Layers, MessageCircle, ShieldCheck, Zap } from "lucide-react";
import type { AppProps } from "../types";

export default function BenefitsPage({ onNavigate }: AppProps) {
  const items = [
    { icon: Wifi, title: "Полностью онлайн", desc: "Заказы, услуги, чат и сделки — через интернет. Работайте из любой точки Беларуси без личных встреч." },
    { icon: Coins, title: "Цены в BYN", desc: "Прозрачный бюджет заказа и цена услуги в белорусских рублях." },
    { icon: Layers, title: "Каталог по специальностям", desc: "Дизайн, IT, тексты, маркетинг, видео и другие направления с подкатегориями." },
    { icon: MessageCircle, title: "Чат на платформе", desc: "Переписка внутри Delora сохраняет историю договорённостей по сделке." },
    { icon: ShieldCheck, title: "Модерация", desc: "Публикации проходят проверку перед появлением в каталоге." },
    { icon: Zap, title: "Быстрый старт", desc: "Регистрация за минуту, создание заказа или услуги — сразу после входа." },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2 mb-6" style={{ color: "#3D63F5" }}>
        <ArrowLeft size={18} /> Назад
      </button>
      <h1 className="mb-8" style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.8rem", fontWeight: 700 }}>
        Преимущества
      </h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="p-5 rounded-2xl border"
            style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(22,72,132,0.04)" }}
          >
            <Icon size={22} color="#3D63F5" className="mb-3" />
            <h3 style={{ color: "#0F172A", fontWeight: 600, marginBottom: 8 }}>{title}</h3>
            <p style={{ color: "#64748B", fontSize: "0.9rem", lineHeight: 1.6 }}>{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
