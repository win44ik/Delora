import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import type { AppProps } from "../types";
import { BRAND } from "../constants";
import { useLang } from "../i18n";

export default function FAQPage({ onNavigate }: AppProps) {
  const { t } = useLang();
  const [open, setOpen] = useState<number | null>(0);

  const faqs = [
    {
      q: "Что такое Delora?",
      a: `${BRAND} — онлайн фриланс-биржа Беларуси. Заказчики публикуют задачи, исполнители — услуги. Общение и сделки проходят через интернет, цены указываются в BYN.`,
    },
    {
      q: "Чем заказ отличается от услуги?",
      a: "Заказ — вы ищете исполнителя и указываете бюджет. Услуга — вы предлагаете работу и указываете цену. Оба типа публикуются в каталоге после модерации.",
    },
    {
      q: "Нужно ли встречаться лично?",
      a: "Нет. Платформа рассчитана на удалённую работу: переписка в чате, передача файлов и договорённости — полностью онлайн.",
    },
    {
      q: "В какой валюте указываются цены?",
      a: "Бюджет заказа и цена услуги указываются в белорусских рублях (BYN).",
    },
    {
      q: "Как создать заказ или услугу?",
      a: "Нажмите «Создать» в шапке. Выберите тип (заказ или услуга), категорию, подкатегорию, описание, цену или бюджет в BYN и срок. После отправки публикация пройдёт модерацию.",
    },
    {
      q: "Сколько длится модерация?",
      a: "Обычно несколько часов в рабочее время. Вы получите уведомление об одобрении или отклонении.",
    },
    {
      q: "Как безопасно провести сделку?",
      a: "Общайтесь только в чате Delora, заранее фиксируйте срок и сумму в BYN, проверяйте результат до подтверждения оплаты. Не переводите деньги до проверки работы.",
    },
    {
      q: "Что делать при нарушении правил?",
      a: "Используйте «Пожаловаться» на странице публикации или в чате, либо напишите в поддержку. Модерация рассмотрит обращение.",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <HelpCircle size={28} style={{ color: "#3D63F5" }} />
        <h1 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.8rem", fontWeight: 700 }}>
          {t("faqTitle") === "faqTitle" ? "Частые вопросы" : t("faqTitle")}
        </h1>
      </div>
      <div className="space-y-3">
        {faqs.map((item, i) => (
          <div
            key={i}
            className="rounded-2xl border overflow-hidden"
            style={{ backgroundColor: "#FFFFFF", borderColor: "rgba(22,72,132,0.04)" }}
          >
            <button
              type="button"
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
              onClick={() => setOpen(open === i ? null : i)}
            >
              <span style={{ color: "#0F172A", fontWeight: 600 }}>{item.q}</span>
              <ChevronDown
                size={18}
                style={{
                  color: "#64748B",
                  transform: open === i ? "rotate(180deg)" : "none",
                  transition: "transform 0.2s",
                }}
              />
            </button>
            {open === i && (
              <div className="px-5 pb-4" style={{ color: "#64748B", lineHeight: 1.65 }}>
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
