import { Link, useLocation } from "react-router-dom";
import { Home, Search, Plus, MessageCircle, User } from "lucide-react";
import { CHATS } from "../data/mock";

const totalUnread = CHATS.reduce((sum, c) => sum + c.unread, 0);

export default function BottomNav() {
  const location = useLocation();
  const path = location.pathname;

  const items = [
    { to: "/home", icon: Home, label: "Главная", badge: 0 },
    { to: "/home", icon: Search, label: "Поиск", badge: 0 },
    { to: "/create-order", icon: Plus, label: "Создать", badge: 0 },
    { to: "/chat", icon: MessageCircle, label: "Чаты", badge: totalUnread },
    { to: "/profile/me", icon: User, label: "Профиль", badge: 0 },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t"
      style={{ backgroundColor: "#241C40", borderColor: "rgba(255,255,255,0.08)" }}
    >
      <div className="flex pb-safe">
        {items.map((item, i) => {
          const active = path === item.to || (item.to === "/chat" && path.startsWith("/chat"));
          const isCreate = item.label === "Создать";

          return (
            <Link
              key={i}
              to={item.to}
              className="flex-1 flex flex-col items-center py-2 gap-0.5 transition-colors relative"
              style={{ color: active ? "#CDF27E" : "#9CA3AF" }}
            >
              {isCreate ? (
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center -mt-4 shadow-lg"
                  style={{ backgroundColor: "#6F4BF2", boxShadow: "0 4px 12px rgba(111,75,242,0.5)" }}
                >
                  <item.icon className="w-5 h-5 text-white" />
                </div>
              ) : (
                <div className="relative">
                  <item.icon className="w-5 h-5" />
                  {item.badge > 0 && (
                    <span
                      className="absolute -top-1.5 -right-2 min-w-[16px] h-4 rounded-full text-[10px] font-bold flex items-center justify-center px-1 animate-pulse"
                      style={{ backgroundColor: "#6F4BF2", color: "#fff" }}
                    >
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  )}
                </div>
              )}
              <span style={{ fontSize: "10px" }}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
