import { Link } from "react-router-dom";
import { ArrowLeft, Ban, ShieldAlert, Heart, AlertTriangle } from "lucide-react";

export default function Rules() {
  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen pb-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/home" className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#6F4BF2" }}>
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-4xl font-bold mb-3">Правила сайта</h1>
        <p style={{ color: "#6B6B8A" }} className="mb-10">Соблюдение правил обеспечивает безопасную и честную работу для всех участников платформы.</p>

        <div className="flex flex-col gap-6 mb-8">
          {/* Prohibited actions */}
          <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div style={{ backgroundColor: "rgba(179,58,58,0.1)", borderRadius: 10 }} className="w-10 h-10 flex items-center justify-center">
                <Ban className="w-5 h-5" style={{ color: "#E74C3C" }} />
              </div>
              <h2 style={{ color: "#1A1A2E" }} className="text-lg font-bold">Запрещённые действия</h2>
            </div>
            {["Мошенничество и обман других пользователей", "Рассылка спама и нежелательных сообщений", "Оскорбления и угрозы в адрес других участников", "Обход встроенного чата для общения вне платформы"].map(item => (
              <div key={item} className="flex items-start gap-3 py-2 border-b last:border-0" style={{ borderColor: "#E8E4FA" }}>
                <Ban className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#E74C3C" }} />
                <p style={{ color: "#4a4a6a" }} className="text-sm">{item}</p>
              </div>
            ))}
          </div>

          {/* Prohibited content */}
          <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div style={{ backgroundColor: "rgba(179,58,58,0.1)", borderRadius: 10 }} className="w-10 h-10 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" style={{ color: "#E74C3C" }} />
              </div>
              <h2 style={{ color: "#1A1A2E" }} className="text-lg font-bold">Запрещённые товары и услуги</h2>
            </div>
            {["Оружие, боеприпасы и опасные вещества", "Наркотические и психотропные вещества", "Алкоголь и табачные изделия", "Контрафактная продукция и нарушение авторских прав"].map(item => (
              <div key={item} className="flex items-start gap-3 py-2 border-b last:border-0" style={{ borderColor: "#E8E4FA" }}>
                <Ban className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#E74C3C" }} />
                <p style={{ color: "#4a4a6a" }} className="text-sm">{item}</p>
              </div>
            ))}
          </div>

          {/* Recommendations */}
          <div style={{ backgroundColor: "white", borderRadius: 16, border: "1px solid #E8E4FA" }} className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div style={{ backgroundColor: "rgba(107,142,90,0.1)", borderRadius: 10 }} className="w-10 h-10 flex items-center justify-center">
                <Heart className="w-5 h-5" style={{ color: "#2ECC71" }} />
              </div>
              <h2 style={{ color: "#1A1A2E" }} className="text-lg font-bold">Рекомендации</h2>
            </div>
            {["Относитесь к другим пользователям с уважением и вежливостью", "Будьте честны в описании услуг, навыков и опыта", "Отвечайте на сообщения своевременно", "Оставляйте честные отзывы после завершения сотрудничества"].map(item => (
              <div key={item} className="flex items-start gap-3 py-2 border-b last:border-0" style={{ borderColor: "#E8E4FA" }}>
                <Heart className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#2ECC71" }} />
                <p style={{ color: "#4a4a6a" }} className="text-sm">{item}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Warning */}
        <div style={{ backgroundColor: "rgba(179,58,58,0.08)", border: "1px solid rgba(179,58,58,0.2)", borderRadius: 14 }} className="p-5 flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "#E74C3C" }} />
          <p style={{ color: "#E74C3C" }} className="text-sm font-medium">
            Нарушение правил может привести к временной или постоянной блокировке аккаунта без возможности восстановления.
          </p>
        </div>
      </div>
    </div>
  );
}
