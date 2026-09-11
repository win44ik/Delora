import { Link } from "react-router-dom";
import { ArrowLeft, MessageSquare, Users, Clock, Eye, MapPin, Shield, AlertTriangle } from "lucide-react";

const TIPS = [
  { icon: MessageSquare, title: "Общайтесь через чат", desc: "Используйте только встроенный чат платформы. Не переходите во внешние мессенджеры до заключения договорённости." },
  { icon: Users, title: "Встречайтесь публично", desc: "Для офлайн-встреч выбирайте людные общественные места: кафе, торговые центры, коворкинги." },
  { icon: Clock, title: "Берите с собой друга", desc: "На первую встречу с незнакомым исполнителем лучше прийти не одному. Предупредите близких о встрече." },
  { icon: Eye, title: "Проверяйте результат", desc: "Осматривайте и проверяйте результат работы перед окончательной оплатой. Требуйте исправлений при необходимости." },
  { icon: MapPin, title: "Не раскрывайте адрес", desc: "Не сообщайте точный домашний адрес незнакомым исполнителям. Используйте нейтральное место для встречи." },
  { icon: Shield, title: "Не переводите предоплату", desc: "Будьте осторожны с предоплатой. Обсуждайте условия оплаты заранее и фиксируйте договорённости в чате." },
];

export default function Safety() {
  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/home" className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#6F4BF2" }}>
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-3">Безопасность на платформе</h1>
        <p style={{ color: "#6B6B8A" }} className="text-lg mb-10">Следуйте этим советам, чтобы ваше сотрудничество на Delora было безопасным и комфортным.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {TIPS.map(t => (
            <div key={t.title} style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }}
              className="p-6 flex gap-4 hover:-translate-y-0.5 transition-transform">
              <div style={{ backgroundColor: "rgba(111,75,242,0.08)", borderRadius: 12 }} className="w-11 h-11 flex items-center justify-center shrink-0">
                <t.icon className="w-5 h-5" style={{ color: "#6F4BF2" }} />
              </div>
              <div>
                <h3 style={{ color: "#1A1A2E" }} className="font-bold mb-1">{t.title}</h3>
                <p style={{ color: "#6B6B8A" }} className="text-sm leading-relaxed">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: "rgba(245,176,0,0.1)", border: "1px solid rgba(245,176,0,0.3)", borderRadius: 14 }} className="p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "#C68A00" }} />
            <div>
              <p style={{ color: "#1A1A2E" }} className="font-semibold mb-1">Что делать при подозрительном поведении</p>
              <p style={{ color: "#4a4a6a" }} className="text-sm leading-relaxed">
                Если пользователь ведёт себя подозрительно, давит на вас или просит перевести деньги без выполнения работы — немедленно заблокируйте его и отправьте жалобу через кнопку в чате. Наши модераторы рассмотрят жалобу в течение 24 часов.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
