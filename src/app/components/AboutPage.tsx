import { ArrowLeft, Globe, ShieldCheck, Wifi, Coins } from "lucide-react";
import type { AppProps } from "../types";
import { BRAND } from "../constants";

export default function AboutPage({ onNavigate }: AppProps) {
  const cards = [
    {
      icon: Wifi,
      title: "Всё через интернет",
      desc: "Публикация, поиск, переписка и сделка — на платформе. Без обязательных личных встреч.",
    },
    {
      icon: Coins,
      title: "Заказы и услуги в BYN",
      desc: "Прозрачный бюджет для заказчика и цена для исполнителя в белорусских рублях.",
    },
    {
      icon: ShieldCheck,
      title: "Модерация и чат",
      desc: "Публикации проверяются, переговоры удобно вести во встроенном чате.",
    },
    {
      icon: Globe,
      title: "Для всей Беларуси",
      desc: "Онлайн-доступ из любого региона — работайте там, где вам удобно.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2 mb-6" style={{ color: "#3D63F5" }}>
        <ArrowLeft size={18} /> Назад
      </button>

      <h1 className="mb-4" style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.9rem", fontWeight: 700 }}>
        О проекте {BRAND}
      </h1>
      <p className="mb-8" style={{ color: "#64748B", lineHeight: 1.7, fontSize: "1.05rem" }}>
        {BRAND} — онлайн фриланс-биржа Беларуси. Заказчики находят исполнителей, фрилансеры берут проекты.
        Каталог, чат и публикации работают через интернет.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 mb-10">
        {cards.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="p-5 rounded-2xl border"
            style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(22,72,132,0.04)" }}
          >
            <Icon size={22} color="#3D63F5" className="mb-3" />
            <h3 style={{ color: "#0F172A", fontWeight: 600, marginBottom: 8 }}>{title}</h3>
            <p style={{ color: "#64748B", lineHeight: 1.6 }}>{desc}</p>
          </div>
        ))}
      </div>

      <div
        className="p-6 rounded-2xl border text-center"
        style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(61,99,245,0.35)" }}
      >
        <p style={{ color: "#0F172A", fontWeight: 600, marginBottom: 8 }}>Готовы начать?</p>
        <p style={{ color: "#64748B", marginBottom: 16 }}>Создайте заказ или услугу — либо откройте каталог.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            type="button"
            onClick={() => onNavigate("create")}
            className="px-5 py-2.5 rounded-xl font-semibold"
            style={{ backgroundColor: "#3D63F5", color: "#fff" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
          >
            Создать
          </button>
          <button
            type="button"
            onClick={() => onNavigate("categories")}
            className="px-5 py-2.5 rounded-xl font-semibold border"
            style={{ borderColor: "#E2E8F0", color: "#0F172A" }}
          >
            В каталог
          </button>
        </div>
      </div>
    </div>
  );
}
