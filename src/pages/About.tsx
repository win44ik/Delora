import { Link } from "react-router-dom";
import { ArrowLeft, Users, ShieldCheck, RefreshCw, Clock, Globe, Heart } from "lucide-react";

const VALUES = [
  { icon: Users, title: "Сообщество", desc: "Мы создаём пространство, где заказчики и исполнители становятся партнёрами." },
  { icon: ShieldCheck, title: "Безопасность", desc: "Каждый пользователь проходит проверку. Мы защищаем ваши данные и сделки." },
  { icon: RefreshCw, title: "Честность", desc: "Прозрачные условия, честные отзывы и реальные рейтинги без накруток." },
  { icon: Clock, title: "Экономия времени", desc: "Найдите исполнителя за минуты, не часы. Удобный поиск и быстрые отклики." },
  { icon: Globe, title: "Вся Беларусь", desc: "Исполнители из всех городов страны. Работайте удалённо или офлайн." },
  { icon: Heart, title: "Доверие", desc: "Система отзывов и рейтингов формирует доверие между участниками." },
];

const STATS = [
  { value: "12 000+", label: "Пользователей" },
  { value: "4 800+", label: "Заказов" },
  { value: "30+", label: "Городов" },
  { value: "4.8 / 5", label: "Рейтинг доверия" },
];

const STEPS = [
  { n: "01", title: "Регистрация", desc: "Создайте аккаунт как заказчик или исполнитель за 2 минуты." },
  { n: "02", title: "Разместите заказ", desc: "Опишите задачу, укажите бюджет и сроки." },
  { n: "03", title: "Общайтесь", desc: "Получайте отклики и обсуждайте детали в удобном чате." },
  { n: "04", title: "Получите результат", desc: "Оплатите работу и оставьте честный отзыв." },
];

export default function About() {
  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/home" className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#6F4BF2" }}>
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <div className="text-center mb-12">
          <div style={{ backgroundColor: "#6F4BF2" }} className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span style={{ fontFamily: "'Playfair Display', serif" }} className="text-white text-2xl font-bold">D</span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-3">Delora</h1>
          <p style={{ color: "#6B6B8A" }} className="text-lg">Платформа для поиска исполнителей и управления проектами</p>
        </div>

        {/* Mission */}
        <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-8 mb-8">
          <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-2xl font-bold mb-4">Наша миссия</h2>
          <p style={{ color: "#4a4a6a" }} className="mb-4 leading-relaxed">
            Delora создана, чтобы каждый талантливый человек в Беларуси мог найти достойную работу, а каждый заказчик — надёжного исполнителя. Мы верим, что профессиональное сообщество строится на доверии и взаимном уважении.
          </p>
          <p style={{ color: "#4a4a6a" }} className="leading-relaxed">
            Наша платформа соединяет людей с задачами и людей с решениями. Без лишних посредников, без скрытых комиссий — только честное сотрудничество между реальными людьми.
          </p>
        </div>

        {/* Values */}
        <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-2xl font-bold mb-6">Наши ценности</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {VALUES.map(v => (
            <div key={v.title} style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6 flex gap-4 hover:-translate-y-0.5 transition-transform">
              <div style={{ backgroundColor: "rgba(111,75,242,0.08)", borderRadius: 12 }} className="w-10 h-10 flex items-center justify-center shrink-0">
                <v.icon className="w-5 h-5" style={{ color: "#6F4BF2" }} />
              </div>
              <div>
                <p style={{ color: "#1A1A2E" }} className="font-semibold mb-1">{v.title}</p>
                <p style={{ color: "#6B6B8A" }} className="text-sm leading-relaxed">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div style={{ background: "linear-gradient(135deg, #241C40, #6F4BF2)", borderRadius: 20 }} className="p-8 mb-10">
          <h2 style={{ fontFamily: "'Playfair Display', serif" }} className="text-2xl font-bold text-white mb-8">Как это работает</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {STEPS.map(s => (
              <div key={s.n}>
                <p style={{ color: "#A38DF2", fontSize: 32, fontFamily: "'Playfair Display', serif" }} className="font-bold mb-2">{s.n}</p>
                <p className="text-white font-semibold mb-1">{s.title}</p>
                <p style={{ color: "rgba(255,255,255,0.65)" }} className="text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {STATS.map(s => (
            <div key={s.label} style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-5 text-center">
              <p style={{ color: "#6F4BF2", fontFamily: "'Playfair Display', serif" }} className="text-3xl font-bold">{s.value}</p>
              <p style={{ color: "#6B6B8A" }} className="text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ backgroundColor: "white", borderRadius: 20, border: "1px solid #E8E4FA" }} className="p-8 text-center">
          <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-2xl font-bold mb-3">Присоединяйтесь к Delora</h3>
          <p style={{ color: "#6B6B8A" }} className="mb-6">Тысячи профессионалов уже работают на платформе. Присоединитесь сегодня.</p>
          <Link to="/create-order"
            style={{ backgroundColor: "#6F4BF2" }}
            className="inline-block px-8 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-opacity">
            Разместить заказ
          </Link>
        </div>
      </div>
    </div>
  );
}
