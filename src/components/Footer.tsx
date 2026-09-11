import { Link } from "react-router-dom";
import { Briefcase, Send } from "lucide-react";

const COL_HEAD = { color: "#F8F6FF", fontSize: 12, letterSpacing: "0.12em", fontWeight: 700 };

export default function Footer() {
  return (
    <footer style={{ backgroundColor: "#241C40" }} className="mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Col 1 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div style={{ backgroundColor: "#6F4BF2" }} className="w-8 h-8 rounded-lg flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <span style={{ fontFamily: "'Playfair Display', serif", color: "#F8F6FF" }} className="text-xl font-bold">Delora</span>
            </div>
            <p style={{ color: "#F8F6FF", opacity: 0.6, fontSize: 11, letterSpacing: "0.1em" }} className="uppercase mb-3">
              СОЕДИНЯЕМ ТАЛАНТЫ
            </p>
            <p style={{ color: "#F8F6FF", opacity: 0.7 }} className="text-sm leading-relaxed">
              Платформа для поиска исполнителей и управления проектами в Беларуси
            </p>
          </div>

          {/* Col 2 */}
          <div>
            <p style={COL_HEAD} className="uppercase mb-4">О ПРОЕКТЕ</p>
            {[
              { to: "/about", label: "О нас" },
              { to: "/how-it-works", label: "Как это работает" },
              { to: "/benefits", label: "Преимущества" },
            ].map(l => (
              <Link key={l.to} to={l.to}
                style={{ color: "#F8F6FF", opacity: 0.75 }}
                className="block text-sm py-1.5 hover:opacity-100 hover:underline transition-opacity">
                {l.label}
              </Link>
            ))}
          </div>

          {/* Col 3 */}
          <div>
            <p style={COL_HEAD} className="uppercase mb-4">ПОМОЩЬ</p>
            {[
              { to: "/faq", label: "FAQ" },
              { to: "/support", label: "Поддержка" },
              { to: "/rules", label: "Правила сайта" },
              { to: "/safety", label: "Безопасность" },
            ].map(l => (
              <Link key={l.to} to={l.to}
                style={{ color: "#F8F6FF", opacity: 0.75 }}
                className="block text-sm py-1.5 hover:opacity-100 hover:underline transition-opacity">
                {l.label}
              </Link>
            ))}
          </div>

          {/* Col 4 */}
          <div>
            <p style={COL_HEAD} className="uppercase mb-4">ДОКУМЕНТЫ</p>
            {[
              { to: "/terms", label: "Пользовательское соглашение" },
              { to: "/privacy", label: "Политика конфиденциальности" },
              { to: "/listing-rules", label: "Правила размещения" },
              { to: "/data-processing", label: "Обработка данных" },
            ].map(l => (
              <Link key={l.to} to={l.to}
                style={{ color: "#F8F6FF", opacity: 0.75 }}
                className="block text-sm py-1.5 hover:opacity-100 hover:underline transition-opacity">
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        <div style={{ borderColor: "rgba(163,141,242,0.2)" }} className="border-t mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div style={{ color: "#F8F6FF", opacity: 0.6 }} className="text-sm flex gap-6">
            <a href="mailto:info@delora.by" className="hover:opacity-100 transition-opacity">info@delora.by</a>
            <span>+375 (29) 123-45-67</span>
          </div>
          <p style={{ color: "#F8F6FF", opacity: 0.5 }} className="text-xs">© 2026 Delora. Все права защищены.</p>
          <div className="flex gap-4">
            <a href="#" style={{ color: "#F8F6FF", opacity: 0.6 }} className="text-sm hover:opacity-100 transition-opacity flex items-center gap-1">
              <Send className="w-3.5 h-3.5" /> VK
            </a>
            <a href="#" style={{ color: "#F8F6FF", opacity: 0.6 }} className="text-sm hover:opacity-100 transition-opacity flex items-center gap-1">
              <Send className="w-3.5 h-3.5" /> TG
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
