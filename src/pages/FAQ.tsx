import { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, ShieldCheck, MessageCircle, Send, Ban, Star, ChevronDown } from "lucide-react";

const FEATURES = [
  { icon: Briefcase, title: "Без комиссий", desc: "Заказы без скрытых платежей" },
  { icon: ShieldCheck, title: "Защита сделок", desc: "Безопасность каждой транзакции" },
  { icon: MessageCircle, title: "Ответ за 15 мин", desc: "Быстрая служба поддержки" },
  { icon: Send, title: "Быстрый отклик", desc: "Исполнители отвечают сразу" },
  { icon: Ban, title: "Контроль общения", desc: "Блокировка нарушителей" },
  { icon: Star, title: "Репутация", desc: "Формируйте рейтинг через отзывы" },
];

const QA = [
  { q: "Как работает Delora?", a: "Delora — это платформа, где заказчики размещают задачи, а исполнители откликаются на них. Вы общаетесь в чате, договариваетесь об условиях и сотрудничаете напрямую." },
  { q: "Как разместить заказ?", a: "Нажмите «Создать заказ» в верхнем меню, заполните форму с описанием задачи, бюджетом и сроками, и опубликуйте. Модерация занимает от 1 до 24 часов." },
  { q: "Сколько времени занимает модерация?", a: "Как правило, от 1 до 24 часов. В большинстве случаев заказ проходит проверку в течение нескольких часов в рабочее время." },
  { q: "Как безопасно общаться с исполнителями?", a: "Используйте только встроенный чат платформы. Не переходите во внешние мессенджеры и не раскрывайте личную контактную информацию до подписания договорённости." },
  { q: "Что делать, если исполнитель нарушает правила?", a: "В чате есть кнопка «Пожаловаться». Нажмите на неё, опишите ситуацию — наши модераторы рассмотрят жалобу в течение 24 часов." },
  { q: "Как удалить заказ?", a: "Откройте страницу заказа и нажмите «Удалить». Удалить можно только заказы без принятых откликов. При наличии откликов — обратитесь в поддержку." },
  { q: "Как работает система отзывов?", a: "После завершения сотрудничества обе стороны могут оставить отзыв. Отзывы влияют на рейтинг и видны всем пользователям платформы. Подделка отзывов запрещена." },
  { q: "Как заблокировать пользователя?", a: "В чате нажмите на имя пользователя, затем выберите «Заблокировать». Заблокированный пользователь больше не сможет отправлять вам сообщения." },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-3">Часто задаваемые вопросы</h1>
        <p style={{ color: "#6B6B8A" }} className="mb-10">Всё, что нужно знать о работе с платформой Delora</p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-10">
          {FEATURES.map(f => (
            <div key={f.title} style={{ backgroundColor: "white", borderRadius: 14, border: "1px solid #E8E4FA" }} className="p-4 flex flex-col items-center text-center gap-2">
              <div style={{ backgroundColor: "rgba(111,75,242,0.08)", borderRadius: 10 }} className="w-10 h-10 flex items-center justify-center">
                <f.icon className="w-5 h-5" style={{ color: "#6F4BF2" }} />
              </div>
              <p style={{ color: "#1A1A2E" }} className="font-semibold text-sm">{f.title}</p>
              <p style={{ color: "#6B6B8A" }} className="text-xs">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 mb-8">
          {QA.map((item, i) => (
            <div key={i} style={{ backgroundColor: "white", borderRadius: 14, border: "1px solid #E8E4FA" }} className="overflow-hidden">
              <button
                className="w-full flex items-center justify-between px-5 py-4 text-left"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span style={{ color: "#1A1A2E" }} className="font-medium text-sm">{item.q}</span>
                <ChevronDown className="w-4 h-4 shrink-0 transition-transform" style={{ color: "#6B6B8A", transform: open === i ? "rotate(180deg)" : "none" }} />
              </button>
              {open === i && (
                <div style={{ borderTop: "1px solid #E8E4FA" }} className="px-5 py-4">
                  <p style={{ color: "#4a4a6a" }} className="text-sm leading-relaxed">{item.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: "rgba(111,75,242,0.06)", borderRadius: 16 }} className="p-7 text-center">
          <p style={{ color: "#1A1A2E" }} className="font-semibold mb-2">Не нашли ответ?</p>
          <p style={{ color: "#6B6B8A" }} className="text-sm mb-5">Наша служба поддержки ответит в течение 15 минут</p>
          <Link to="/support" style={{ backgroundColor: "#6F4BF2" }}
            className="inline-block px-7 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-opacity text-sm">
            Написать в поддержку
          </Link>
        </div>
      </div>
    </div>
  );
}
