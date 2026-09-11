import { Link } from "react-router-dom";
import { ArrowLeft, UserPlus, FileText, MessageCircle, Users, Star } from "lucide-react";

const STEPS = [
  { n: 1, icon: UserPlus, title: "Зарегистрируйтесь", desc: "Создайте аккаунт как заказчик или исполнитель. Заполните профиль, добавьте фото и навыки — это займёт не больше 5 минут." },
  { n: 2, icon: FileText, title: "Разместите заказ", desc: "Опишите задачу подробно, укажите бюджет и желаемые сроки. Чем точнее описание — тем лучше отклики вы получите." },
  { n: 3, icon: MessageCircle, title: "Получите отклики", desc: "Исполнители увидят ваш заказ и предложат свои услуги. Изучите каждый отклик, задайте вопросы в чате." },
  { n: 4, icon: Users, title: "Выберите исполнителя", desc: "Просмотрите профили, рейтинги и отзывы. Выберите того, кому доверяете, и договоритесь об условиях." },
  { n: 5, icon: Star, title: "Получите результат", desc: "Работа выполнена — оплатите и оставьте честный отзыв. Ваш отзыв помогает другим заказчикам сделать правильный выбор." },
];

export default function HowItWorks() {
  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/home" className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#6F4BF2" }}>
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-3">Как работает Delora</h1>
        <p style={{ color: "#6B6B8A" }} className="text-lg mb-10">Пять простых шагов от задачи до результата</p>

        <div className="flex flex-col gap-4 mb-10">
          {STEPS.map((s, i) => (
            <div key={s.n} className="relative flex gap-6">
              {i < STEPS.length - 1 && (
                <div style={{ position: "absolute", left: 23, top: 60, width: 2, height: "calc(100% - 8px)", backgroundColor: "#E8E4FA" }} />
              )}
              <div style={{ backgroundColor: "#6F4BF2", borderRadius: "50%" }} className="w-12 h-12 flex items-center justify-center shrink-0 z-10">
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="flex-1 p-6 mb-2">
                <div className="flex items-center gap-3 mb-2">
                  <span style={{ color: "#A38DF2", fontSize: 13, fontWeight: 700 }}>Шаг {s.n}</span>
                </div>
                <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-xl font-bold mb-2">{s.title}</h3>
                <p style={{ color: "#6B6B8A" }} className="leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: "rgba(111,75,242,0.06)", borderRadius: 16 }} className="p-8 text-center">
          <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-xl font-bold mb-2">Остались вопросы?</h3>
          <p style={{ color: "#6B6B8A" }} className="mb-5">Наша служба поддержки отвечает в течение 15 минут</p>
          <Link to="/support"
            style={{ backgroundColor: "#6F4BF2" }}
            className="inline-block px-7 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-opacity">
            Написать в поддержку
          </Link>
        </div>
      </div>
    </div>
  );
}
