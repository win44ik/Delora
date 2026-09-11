import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle, XCircle, FileText, Clock, AlertTriangle } from "lucide-react";

export default function ListingRules() {
  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/home" className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#6F4BF2" }}>
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-10">Правила размещения заказов</h1>

        <div className="flex flex-col gap-6 mb-8">
          <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-6 h-6" style={{ color: "#2ECC71" }} />
              <h2 style={{ color: "#1A1A2E" }} className="text-lg font-bold">Что разрешено</h2>
            </div>
            {["Реальные задачи с понятным описанием и целью", "Честное описание объёма и сложности работы", "Адекватные бюджеты, соответствующие рынку", "Указание реальных сроков выполнения"].map(item => (
              <div key={item} className="flex items-start gap-3 py-2 border-b last:border-0" style={{ borderColor: "#E8E4FA" }}>
                <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#2ECC71" }} />
                <p style={{ color: "#4a4a6a" }} className="text-sm">{item}</p>
              </div>
            ))}
          </div>

          <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <XCircle className="w-6 h-6" style={{ color: "#E74C3C" }} />
              <h2 style={{ color: "#1A1A2E" }} className="text-lg font-bold">Что запрещено</h2>
            </div>
            {["Мошеннические заказы с целью обмана исполнителей", "Спам и дублирование одного и того же заказа", "Оскорбительные или унижающие описания", "Заказы, нарушающие законодательство Республики Беларусь"].map(item => (
              <div key={item} className="flex items-start gap-3 py-2 border-b last:border-0" style={{ borderColor: "#E8E4FA" }}>
                <XCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#E74C3C" }} />
                <p style={{ color: "#4a4a6a" }} className="text-sm">{item}</p>
              </div>
            ))}
          </div>

          <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-6 h-6" style={{ color: "#6F4BF2" }} />
              <h2 style={{ color: "#1A1A2E" }} className="text-lg font-bold">Требования к заказу</h2>
            </div>
            {["Понятный заголовок, отражающий суть задачи", "Подробное описание (не менее 50 символов)", "Реалистичный бюджет или диапазон", "Желаемый срок выполнения"].map(item => (
              <div key={item} className="flex items-start gap-3 py-2 border-b last:border-0" style={{ borderColor: "#E8E4FA" }}>
                <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#6F4BF2" }} />
                <p style={{ color: "#4a4a6a" }} className="text-sm">{item}</p>
              </div>
            ))}
          </div>

          <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-6 h-6" style={{ color: "#6F4BF2" }} />
              <h2 style={{ color: "#1A1A2E" }} className="text-lg font-bold">Процесс модерации</h2>
            </div>
            <p style={{ color: "#4a4a6a" }} className="text-sm leading-relaxed">
              Каждый заказ проходит модерацию в течение 1–24 часов. После проверки вы получите уведомление о решении. В случае отказа — рекомендации по исправлению. Повторная публикация возможна после устранения замечаний.
            </p>
          </div>
        </div>

        <div style={{ backgroundColor: "rgba(179,58,58,0.08)", border: "1px solid rgba(179,58,58,0.2)", borderRadius: 14 }} className="p-5 flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "#E74C3C" }} />
          <p style={{ color: "#E74C3C" }} className="text-sm font-medium">
            Важно! Нарушение правил размещения может привести к удалению заказа и блокировке аккаунта без предупреждения.
          </p>
        </div>
      </div>
    </div>
  );
}
