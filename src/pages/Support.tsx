import { Link, useNavigate } from "react-router-dom";
import { MessageCircle, LogIn } from "lucide-react";

const isLoggedIn = true; // Mock: replace with real auth check

export default function Support() {
  const navigate = useNavigate();

  if (isLoggedIn) {
    return (
      <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen flex items-center justify-center pb-20">
        <div style={{ backgroundColor: "white", borderRadius: 20, border: "1px solid #E8E4FA" }} className="p-10 max-w-md w-full text-center mx-4">
          <div style={{ backgroundColor: "rgba(111,75,242,0.08)", borderRadius: "50%" }} className="w-16 h-16 flex items-center justify-center mx-auto mb-5">
            <MessageCircle className="w-8 h-8" style={{ color: "#6F4BF2" }} />
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-2xl font-bold mb-3">Служба поддержки</h1>
          <p style={{ color: "#6B6B8A" }} className="mb-7 text-sm leading-relaxed">
            Мы создадим для вас чат с командой поддержки. Среднее время ответа — 15 минут.
          </p>
          <button
            onClick={() => navigate("/chat")}
            style={{ backgroundColor: "#6F4BF2" }}
            className="w-full py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" /> Открыть чат поддержки
          </button>
          <p style={{ color: "#6B6B8A" }} className="text-xs mt-4">
            Также доступен email: <a href="mailto:info@delora.by" style={{ color: "#6F4BF2" }} className="hover:underline">info@delora.by</a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#F8F6FF" }} className="min-h-screen flex items-center justify-center pb-20">
      <div style={{ backgroundColor: "white", borderRadius: 20, border: "1px solid #E8E4FA" }} className="p-10 max-w-md w-full text-center mx-4">
        <div style={{ backgroundColor: "rgba(111,75,242,0.08)", borderRadius: "50%" }} className="w-16 h-16 flex items-center justify-center mx-auto mb-5">
          <LogIn className="w-8 h-8" style={{ color: "#6F4BF2" }} />
        </div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1A1A2E" }} className="text-2xl font-bold mb-3">Служба поддержки</h1>
        <p style={{ color: "#6B6B8A" }} className="mb-7 text-sm">Для доступа к чату поддержки необходима авторизация</p>
        <Link to="/auth"
          style={{ backgroundColor: "#6F4BF2" }}
          className="block w-full py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-opacity text-center">
          Войти
        </Link>
      </div>
    </div>
  );
}
