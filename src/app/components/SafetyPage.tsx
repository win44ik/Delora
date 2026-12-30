import { ArrowLeft, MessageCircle, CheckCircle, Wifi, Flag } from "lucide-react";
import type { AppProps } from "../types";

export default function SafetyPage({ onNavigate }: AppProps) {
  const items = [
    { icon: MessageCircle, title: "Чат на платформе", desc: "Ведите переговоры в чате Delora — так проще подтвердить условия и сохранить историю." },
    { icon: CheckCircle, title: "Проверка результата", desc: "Не подтверждайте оплату, пока не получили и не проверили работу." },
    { icon: Wifi, title: "Только онлайн", desc: "Все этапы сделки — через интернет. Не передавайте доступы и деньги вне согласованных условий." },
    { icon: Flag, title: "Жалобы и модерация", desc: "При нарушениях отправьте жалобу — команда рассмотрит обращение." },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2 mb-6" style={{ color: "#3D63F5" }}>
        <ArrowLeft size={18} /> Назад
      </button>
      <h1 className="mb-8" style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.8rem", fontWeight: 700 }}>
        Безопасность
      </h1>
      <div className="space-y-4">
        {items.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="p-5 rounded-2xl border"
            style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(22,72,132,0.04)" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon size={18} color="#3D63F5" />
              <h3 style={{ color: "#0F172A", fontWeight: 600 }}>{title}</h3>
            </div>
            <p style={{ color: "#64748B", lineHeight: 1.6 }}>{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
