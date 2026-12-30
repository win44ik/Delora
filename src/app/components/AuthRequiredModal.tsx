import { X } from "lucide-react";

export default function AuthRequiredModal({ onClose, onNavigate }: { onClose: () => void; onNavigate: (page: "auth") => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
      <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="flex justify-between items-center mb-4">
          <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "#0F172A" }}>Необходима авторизация</h3>
          <button onClick={onClose}><X size={18} style={{ color: "#475569" }} /></button>
        </div>
        <p style={{ fontSize: "0.88rem", color: "#0F172A", marginBottom: 12 }}>
          Для выполнения данного действия необходимо войти в аккаунт или зарегистрироваться.
        </p>
        <div className="flex gap-3 mt-4">
          <button onClick={() => { onClose(); onNavigate("auth"); }} className="flex-1 py-2 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>Войти</button>
          <button onClick={() => { onClose(); onNavigate("auth"); }} className="flex-1 py-2 rounded-xl border border-border" style={{ color: "#0F172A" }}>Зарегистрироваться</button>
        </div>
      </div>
    </div>
  );
}