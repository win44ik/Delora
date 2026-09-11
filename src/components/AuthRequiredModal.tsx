import { useNavigate } from "react-router-dom";
import { X, LogIn, UserPlus, ShieldCheck } from "lucide-react";

interface AuthRequiredModalProps {
  onClose: () => void;
  message?: string;
}

export default function AuthRequiredModal({ onClose, message }: AuthRequiredModalProps) {
  const navigate = useNavigate();

  const goTo = (tab: "login" | "register") => {
    onClose();
    navigate(`/auth?tab=${tab}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(36,28,64,0.65)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
        style={{ border: "1px solid #E8E4FA" }}
      >
        {/* Header stripe */}
        <div
          className="px-6 py-5 flex items-center justify-between"
          style={{ background: "linear-gradient(120deg, #241C40 0%, #6F4BF2 100%)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: "rgba(205,242,126,0.2)" }}
            >
              <ShieldCheck className="w-5 h-5" style={{ color: "#CDF27E" }} />
            </div>
            <div>
              <p className="font-bold text-white font-display">Требуется вход</p>
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>Delora</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{ backgroundColor: "rgba(255,255,255,0.15)", color: "#fff" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-sm leading-relaxed mb-6" style={{ color: "#6B6B8A" }}>
            {message ?? "Чтобы продолжить, войдите в аккаунт или создайте новый — это займёт меньше минуты."}
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => goTo("login")}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-semibold text-white text-sm transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ backgroundColor: "#6F4BF2", boxShadow: "0 4px 14px rgba(111,75,242,0.35)" }}
            >
              <LogIn className="w-4 h-4" />
              Войти в аккаунт
            </button>

            <button
              onClick={() => goTo("register")}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ backgroundColor: "#F0EBFF", color: "#6F4BF2" }}
            >
              <UserPlus className="w-4 h-4" />
              Создать аккаунт
            </button>

            <button
              onClick={onClose}
              className="w-full py-2.5 text-sm font-medium transition-colors hover:opacity-70"
              style={{ color: "#6B6B8A" }}
            >
              Продолжить без входа
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
