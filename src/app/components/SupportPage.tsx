import { useEffect, useRef } from "react";
import { HeadphonesIcon, MessageCircle } from "lucide-react";
import type { AppProps } from "../types";

export default function SupportPage({ currentUser, chats, onNavigate, onStartChat }: AppProps) {
  const startedRef = useRef(false);

  useEffect(() => {
    if (!currentUser || startedRef.current) return;
    const supportChat = chats.find(
      (c) =>
        c.participantId === "support" &&
        Array.isArray(c.participants) &&
        c.participants.includes(currentUser.id) &&
        !c.deleted
    );
    if (supportChat) {
      onNavigate("chat");
      return;
    }
    startedRef.current = true;
    onStartChat("support", "Служба поддержки", "Чат с поддержкой");
    setTimeout(() => onNavigate("chat"), 150);
  }, [currentUser, chats, onStartChat, onNavigate]);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-center">
        <div className="rounded-2xl p-8 border border-border" style={{ backgroundColor: "#FFFFFF" }}>
          <MessageCircle size={48} style={{ color: "#6B7283", marginBottom: 16 }} />
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A", marginBottom: 8 }}>
            Необходима авторизация
          </h3>
          <p style={{ color: "#475569", marginBottom: 16 }}>Пожалуйста, войдите в аккаунт, чтобы обратиться в поддержку.</p>
          <button onClick={() => onNavigate("auth")} className="px-6 py-2 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
            Войти
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 text-center">
      <div className="rounded-2xl p-8 border border-border" style={{ backgroundColor: "#FFFFFF" }}>
        <HeadphonesIcon size={48} style={{ color: "#164884", marginBottom: 16 }} />
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A", marginBottom: 8 }}>
          Перенаправление в чат поддержки...
        </h3>
        <p style={{ fontSize: "0.85rem", color: "#475569" }}>Пожалуйста, подождите.</p>
      </div>
    </div>
  );
}
