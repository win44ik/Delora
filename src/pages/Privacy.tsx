import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SECTIONS = [
  { title: "1. Какие данные мы собираем", text: "Мы собираем: имя и фамилию, адрес электронной почты, номер телефона (по желанию), город проживания, фотографию профиля (по желанию), историю заказов и откликов, данные о переписке в чате платформы." },
  { title: "2. Как мы используем ваши данные", text: "Собранные данные используются исключительно для: обеспечения работы платформы и её функций, персонализации интерфейса и рекомендаций, отправки уведомлений об активности, модерации контента и обеспечения безопасности, улучшения качества сервиса на основе аналитики." },
  { title: "3. Передача данных третьим лицам", text: "Мы не продаём и не передаём ваши персональные данные третьим лицам без вашего согласия, за исключением случаев, предусмотренных законодательством Республики Беларусь, или при наличии вашего явного согласия на такую передачу." },
  { title: "4. Хранение и защита данных", text: "Ваши данные хранятся на защищённых серверах с применением шифрования. Мы используем современные технические и организационные меры для предотвращения несанкционированного доступа, изменения или уничтожения данных." },
  { title: "5. Ваши права", text: "Вы имеете право: получить доступ к своим персональным данным, потребовать исправления неточных данных, запросить удаление ваших данных, отозвать согласие на обработку данных. Для реализации своих прав обращайтесь по адресу: info@delora.by." },
  { title: "6. Изменения политики", text: "Мы можем обновлять настоящую Политику конфиденциальности. О существенных изменениях мы уведомим вас по электронной почте или через уведомление на платформе не менее чем за 7 дней до вступления изменений в силу." },
];

export default function Privacy() {
  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/home" className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#6F4BF2" }}>
          <ArrowLeft className="w-4 h-4" /> Назад
        </Link>

        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-10">Политика конфиденциальности</h1>

        <div className="flex flex-col gap-6">
          {SECTIONS.map(s => (
            <div key={s.title} style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6">
              <h2 style={{ color: "#1A1A2E", fontFamily: "'Playfair Display', serif" }} className="text-xl font-bold mb-3">{s.title}</h2>
              <p style={{ color: "#4a4a6a" }} className="leading-relaxed text-sm">{s.text}</p>
            </div>
          ))}
        </div>

        <p style={{ color: "#6B6B8A" }} className="text-sm mt-8 text-center">Последнее обновление: 10 июня 2026 г.</p>
      </div>
    </div>
  );
}
