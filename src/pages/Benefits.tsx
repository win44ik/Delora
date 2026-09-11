import { Link } from "react-router-dom";
import { ArrowLeft, Shield, CreditCard, MessageCircle, Headphones, ThumbsUp, Globe } from "lucide-react";

const BENEFITS = [
  { icon: Shield, title: "Безопасные сделки", desc: "Все пользователи проходят верификацию. Система жалоб и модерации защищает вас от мошенников." },
  { icon: CreditCard, title: "Без комиссий", desc: "Размещение заказов и откликов полностью бесплатно. Никаких скрытых платежей." },
  { icon: MessageCircle, title: "Удобный чат", desc: "Встроенный мессенджер с историей переписки. Общайтесь прямо на платформе." },
  { icon: Headphones, title: "Поддержка 24/7", desc: "Наша команда всегда на связи. Ответим на вопрос в течение 15 минут." },
  { icon: ThumbsUp, title: "Система отзывов", desc: "Честные отзывы после каждого заказа. Рейтинг формируется на реальных оценках." },
  { icon: Globe, title: "Вся Беларусь", desc: "Исполнители из 30+ городов. Работайте удалённо или встречайтесь офлайн." },
];

export default function Benefits() {
  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/home" className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#6F4BF2" }}>
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-3">Преимущества платформы</h1>
        <p style={{ color: "#6B6B8A" }} className="text-lg mb-10">Почему тысячи людей выбирают Delora для поиска исполнителей</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {BENEFITS.map(b => (
            <div key={b.title} style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }}
              className="p-6 flex gap-4 hover:-translate-y-0.5 transition-transform">
              <div style={{ backgroundColor: "rgba(111,75,242,0.08)", borderRadius: 12 }} className="w-12 h-12 flex items-center justify-center shrink-0">
                <b.icon className="w-6 h-6" style={{ color: "#6F4BF2" }} />
              </div>
              <div>
                <h3 style={{ color: "#1A1A2E" }} className="font-bold mb-1">{b.title}</h3>
                <p style={{ color: "#6B6B8A" }} className="text-sm leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: "linear-gradient(135deg, #241C40, #6F4BF2)", borderRadius: 20 }} className="p-8 text-center">
          <h3 style={{ fontFamily: "'Playfair Display', serif" }} className="text-2xl font-bold text-white mb-3">Убедитесь сами</h3>
          <p style={{ color: "rgba(255,255,255,0.7)" }} className="mb-6">Присоединитесь к тысячам пользователей, которые уже работают на Delora</p>
          <Link to="/auth"
            style={{ backgroundColor: "#F8F6FF", color: "#1A1A2E" }}
            className="inline-block px-8 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity">
            Начать бесплатно
          </Link>
        </div>
      </div>
    </div>
  );
}
