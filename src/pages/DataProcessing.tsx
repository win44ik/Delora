import { Link } from "react-router-dom";
import { ArrowLeft, UserCheck, Lock, Shield, Mail, Trash2 } from "lucide-react";

const BLOCKS = [
  { icon: UserCheck, title: "Какие данные собираем", text: "Имя и фамилия, адрес электронной почты, номер телефона (по желанию), город, фотография профиля (по желанию), история заказов и откликов, техническая информация о сессии." },
  { icon: Lock, title: "Как используем данные", text: "Данные используются для работы платформы, персонализации интерфейса, модерации контента, отправки уведомлений и улучшения качества сервиса. Данные не передаются третьим лицам без вашего согласия." },
  { icon: Shield, title: "Хранение и защита", text: "Данные хранятся на защищённых серверах в Республике Беларусь. Применяется шифрование данных при передаче (TLS) и хранении. Доступ к данным имеют только авторизованные сотрудники." },
  { icon: Mail, title: "Ваши права", text: "Вы можете запросить доступ к своим данным, потребовать исправления неточностей, запросить удаление аккаунта и всех связанных данных, а также отозвать согласие на обработку персональных данных." },
  { icon: Trash2, title: "Удаление данных", text: "По вашему запросу все персональные данные будут удалены в течение 30 дней. Для подачи запроса свяжитесь с нами по адресу info@delora.by или через форму обратной связи в настройках аккаунта." },
];

export default function DataProcessing() {
  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/home" className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#6F4BF2" }}>
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-10">Обработка персональных данных</h1>

        <div className="flex flex-col gap-5 mb-8">
          {BLOCKS.map(b => (
            <div key={b.title} style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6 flex gap-4">
              <div style={{ backgroundColor: "rgba(111,75,242,0.08)", borderRadius: 12 }} className="w-11 h-11 flex items-center justify-center shrink-0">
                <b.icon className="w-5 h-5" style={{ color: "#6F4BF2" }} />
              </div>
              <div>
                <h3 style={{ color: "#1A1A2E" }} className="font-bold mb-2">{b.title}</h3>
                <p style={{ color: "#4a4a6a" }} className="text-sm leading-relaxed">{b.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: "rgba(111,75,242,0.06)", borderRadius: 14 }} className="p-6 text-center">
          <p style={{ color: "#1A1A2E" }} className="font-semibold mb-2">Контакты по вопросам обработки данных</p>
          <a href="mailto:info@delora.by" style={{ color: "#6F4BF2" }} className="text-sm font-medium hover:underline">info@delora.by</a>
        </div>
      </div>
    </div>
  );
}
