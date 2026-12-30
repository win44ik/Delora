import { useState } from "react";
import { KeyRound, Mail } from "lucide-react";
import type { AppProps } from "../types";
import { BRAND } from "../constants";
import { useAuth } from "../../context/AuthContext";

export default function ForgotPasswordPage({ onNavigate }: AppProps) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError("Введите email."); return; }
    setError("");
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (err: any) {
      switch (err?.code) {
        case "auth/invalid-email":
          setError("Некорректный формат email. Проверьте адрес.");
          break;
        case "auth/user-not-found":
          setError("Пользователь с таким email не найден. Проверьте адрес или зарегистрируйтесь.");
          break;
        case "auth/too-many-requests":
          setError("Слишком много запросов. Попробуйте позже.");
          break;
        case "auth/network-request-failed":
          setError("Ошибка сети. Проверьте подключение к интернету.");
          break;
        default:
          setError(err?.message || "Не удалось отправить письмо. Попробуйте позже.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F7F8FC", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: "#3D63F5", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                <polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
              </svg>
            </div>
            <div style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 700, fontSize: "1.25rem", color: "#0F172A" }}>{BRAND}</div>
          </div>
        </div>

        <div style={{ backgroundColor: "#FFFFFF", borderRadius: 24, boxShadow: "0 20px 60px #E2E8F0", padding: "36px 36px 32px" }}>
          {!sent ? (
            <>
              <div style={{ textAlign: "center", marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}><KeyRound size={32} style={{ color: "#164884" }} /></div>
                <h2 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.45rem", fontWeight: 700, marginBottom: 6 }}>Восстановление пароля</h2>
                <p style={{ color: "#475569", fontSize: "0.86rem", lineHeight: 1.6 }}>
                  Введите email, указанный при регистрации. Мы отправим письмо со ссылкой для сброса пароля.
                </p>
              </div>
              {error && <ErrorBox text={error} />}
              <form onSubmit={handleSendEmail} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={labelStyle}>Email <span style={{ color: "#164884" }}>*</span></label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required
                    style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                </div>
                <button type="submit" disabled={busy} style={{ ...btnPrimary, opacity: busy ? 0.7 : 1, cursor: busy ? "wait" : "pointer" }}>
                  {busy ? "Отправка…" : "Отправить ссылку для восстановления"}
                </button>
                <button type="button" onClick={() => onNavigate("auth")} style={btnSecondary}>← Вернуться ко входу</button>
              </form>
            </>
          ) : (
            <div style={{ textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Mail size={36} style={{ color: "#164884" }} /></div>
              <h2 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.4rem", fontWeight: 700, marginBottom: 12 }}>Письмо отправлено</h2>
              <p style={{ color: "#475569", fontSize: "0.88rem", lineHeight: 1.7, marginBottom: 20 }}>
                На адрес <strong style={{ color: "#0F172A" }}>{email.trim()}</strong> отправлено письмо со ссылкой для сброса пароля. Перейдите по ссылке из письма и задайте новый пароль.
              </p>
              <div style={{ padding: "12px 16px", borderRadius: 12, backgroundColor: "rgba(108,140,255,0.07)", border: "1px solid rgba(108,140,255,0.14)", marginBottom: 20, textAlign: "left" }}>
                <p style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.6, margin: 0 }}>
                  Проверьте папку «Спам», если письмо не пришло в течение 5 минут. Пароль меняется только по ссылке из письма.
                </p>
              </div>
              <button type="button" onClick={() => onNavigate("auth")} style={btnPrimary}>Перейти ко входу</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#0F172A", marginBottom: 6 };
const inputStyle: React.CSSProperties = { width: "100%", padding: "11px 14px", borderRadius: 11, border: "1.5px solid #E2E8F0", backgroundColor: "rgba(22,72,132,0.04)", color: "#0F172A", fontFamily: "'Inter',sans-serif", fontSize: "0.88rem", outline: "none", boxSizing: "border-box" };
const focusStyle = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = "#164884"; };
const blurStyle  = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = "#E2E8F0"; };
const btnPrimary:   React.CSSProperties = { width: "100%", padding: "13px", borderRadius: 12, backgroundColor: "#3D63F5", color: "#FFFFFF", border: "none", cursor: "pointer", fontWeight: 600, fontSize: "0.93rem", fontFamily: "'Inter',sans-serif" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"};
const btnSecondary: React.CSSProperties = { width: "100%", padding: "11px", borderRadius: 12, backgroundColor: "transparent", color: "#475569", border: "1.5px solid #E2E8F0", cursor: "pointer", fontSize: "0.88rem", fontFamily: "'Inter',sans-serif" };

function ErrorBox({ text }: { text: string }) {
  return <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: "rgba(192,57,43,0.1)", border: "1px solid rgba(192,57,43,0.2)", color: "#c0392b", fontSize: "0.82rem", marginBottom: 14 }}>{text}</div>;
}
