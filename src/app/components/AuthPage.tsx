import { useState } from "react";
import { ShieldCheck, MessageCircle, Bot, ArrowLeftRight, Star, Clock, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import type { AppProps } from "../types";
import { BRAND } from "../constants";
import logo from "../../assets/logo.png";
import authBg from "../../assets/auth-bg.png";
import safetyBg from "../../assets/safety-block.jpeg";
import footerStripe from "../../assets/footer-stripe.png";
import Snowfall from "./Snowfall";

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 14px",
  borderRadius: 11,
  border: "1.5px solid #D8DEE9",
  backgroundColor: "rgba(22,72,132,0.04)",
  color: "#0F172A",
  fontSize: "0.87rem",
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "0.78rem",
  fontWeight: 600,
  color: "#0F172A",
  marginBottom: 6,
};

const primaryBtn = (enabled = true): React.CSSProperties => ({
  width: "100%",
  padding: "12px 16px",
  borderRadius: 12,
  border: "none",
  backgroundColor: enabled ? "#3D63F5" : "#94A3B8",
  color: "#FFFFFF",
  fontWeight: 600,
  fontSize: "0.9rem",
  cursor: enabled ? "pointer" : "not-allowed",
  backgroundImage: (enabled) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
});

export default function AuthPage({ onNavigate }: AppProps) {
  const { login, register, loginWithGoogle, resendVerification } = useAuth();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [remember, setRemember] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showPass2, setShowPass2] = useState(false);
  const [busy, setBusy] = useState(false);
  const [emailNotVerified, setEmailNotVerified] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendInfo, setResendInfo] = useState("");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const [regFirst, setRegFirst] = useState("");
  const [regLast, setRegLast] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regPass2, setRegPass2] = useState("");

  const [registered, setRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const mapAuthError = (err: any) => {
    switch (err?.code) {
      case "auth/invalid-credential":
        return "Неверный email или пароль. Проверьте введённые данные.";
      case "auth/user-not-found":
        return "Пользователь с таким email не найден. Зарегистрируйтесь.";
      case "auth/wrong-password":
        return "Неверный пароль. Попробуйте ещё раз или восстановите пароль.";
      case "auth/too-many-requests":
        return "Слишком много попыток. Подождите немного и попробуйте снова.";
      case "auth/user-disabled":
        return "Этот аккаунт был заблокирован. Обратитесь в поддержку.";
      case "auth/network-request-failed":
        return "Ошибка сети. Проверьте подключение к интернету.";
      case "auth/email-not-verified":
        return err.message || "Email ещё не подтверждён. Проверьте почту.";
      default:
        return err?.message || "Произошла ошибка при входе. Попробуйте позже.";
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setResendInfo("");
    setEmailNotVerified(false);
    setBusy(true);
    try {
      await login(loginEmail.trim(), loginPass, remember);
      onNavigate("home");
    } catch (err: any) {
      if (err?.code === "auth/email-not-verified") {
        setEmailNotVerified(true);
      }
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setError("");
    setResendInfo("");
    if (!loginEmail.trim() || !loginPass) {
      setError("Для повторной отправки письма введите email и пароль от аккаунта.");
      return;
    }
    setResendBusy(true);
    try {
      const res = await resendVerification(loginEmail.trim(), loginPass);
      if (res.alreadyVerified) {
        setEmailNotVerified(false);
        setResendInfo("Email уже подтверждён. Теперь вы можете войти.");
      } else {
        setResendInfo(`Письмо с подтверждением повторно отправлено на ${loginEmail.trim()}. Проверьте почту и папку «Спам».`);
      }
    } catch (err: any) {
      setError(mapAuthError(err));
    } finally {
      setResendBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!agree) {
      setError("Необходимо принять пользовательское соглашение.");
      return;
    }
    if (regPass !== regPass2) {
      setError("Пароли не совпадают.");
      return;
    }
    if (regPass.length < 6) {
      setError("Пароль должен содержать минимум 6 символов.");
      return;
    }
    try {
      await register(regEmail.trim(), regPass, regFirst.trim(), regLast.trim());
      setRegistered(true);
      setRegisteredEmail(regEmail);
      setTab("login");
      setRegFirst("");
      setRegLast("");
      setRegEmail("");
      setRegPass("");
      setRegPass2("");
      setAgree(false);
    } catch (err: any) {
      const errorCode = err.code;
      let userMessage = "";
      switch (errorCode) {
        case "auth/email-already-in-use":
          userMessage = "Этот email уже зарегистрирован. Войдите в аккаунт.";
          break;
        case "auth/invalid-email":
          userMessage = "Некорректный формат email. Проверьте введённый адрес.";
          break;
        case "auth/weak-password":
          userMessage = "Слишком слабый пароль. Минимум 6 символов.";
          break;
        case "auth/network-request-failed":
          userMessage = "Ошибка сети. Проверьте подключение к интернету.";
          break;
        default:
          userMessage = err.message || "Произошла ошибка. Попробуйте позже.";
      }
      setError(userMessage);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setResendInfo("");
    setEmailNotVerified(false);
    try {
      await loginWithGoogle();
      onNavigate("home");
    } catch (err: any) {
      if (err?.code === "auth/popup-closed-by-user" || err?.code === "auth/cancelled-popup-request") return;
      if (err?.code === "auth/popup-blocked") {
        setError("Браузер заблокировал всплывающее окно Google. Разрешите всплывающие окна и попробуйте снова.");
        return;
      }
      setError(err.message || "Не удалось войти через Google.");
    }
  };

  const features = [
    { Icon: ShieldCheck, title: "Безопасные сделки", desc: "Заказы, услуги и сообщения проходят проверку." },
    { Icon: MessageCircle, title: "Удобное общение", desc: "Встроенный чат прямо на платформе." },
    { Icon: Bot, title: "Модерация", desc: "Проверка объявлений и портфолио." },
    { Icon: ArrowLeftRight, title: "Заказы и услуги", desc: "Публикуйте задачи и предлагайте навыки в BYN." },
  ];

  return (
    <div className="min-h-screen flex flex-col-reverse lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,520px)_minmax(0,1fr)]" style={{ backgroundColor: "#F7FAFF" }}>
      {/* Левая часть — бренд/фон (на мобильном — прежний вариант: блок после формы) */}
      <div
        className="relative flex flex-col justify-start p-6 sm:p-8 lg:p-10 xl:p-12 overflow-hidden lg:sticky lg:top-0 lg:h-screen"
        style={{ backgroundImage: `url(${authBg})`, backgroundSize: "cover", backgroundPosition: "left center" }}
      >
        <Snowfall count={45} opacity={0.7} />
        <div className="absolute rounded-full pointer-events-none" style={{ top: -80, right: -60, width: 280, height: 280, background: "rgba(255,255,255,0.08)" }} />
        <div className="absolute rounded-full pointer-events-none" style={{ bottom: -40, left: -40, width: 200, height: 200, background: "rgba(255,255,255,0.06)" }} />

        <div className="relative z-10 flex items-center gap-3">
          <img src={logo} alt="Delora" style={{ width: 44, height: 44, objectFit: "contain" }} />
          <div>
            <div style={{ fontFamily: "'Manrope', sans-serif", color: "#FFFFFF", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}>{BRAND}</div>
            <div style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.78)", letterSpacing: "0.06em", marginTop: 3 }}>ФРИЛАНС БЕЛАРУСИ</div>
          </div>
        </div>

        <div className="relative z-10 mt-8 lg:mt-10 max-w-md">
          <h1 style={{ fontFamily: "'Manrope', sans-serif", color: "#FFFFFF", fontSize: "clamp(1.55rem, 2.1vw, 2.2rem)", fontWeight: 700, lineHeight: 1.2, marginBottom: 14 }}>
            Биржа заказов и услуг для фрилансеров Беларуси
          </h1>
          <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "0.92rem", lineHeight: 1.65, maxWidth: 420 }}>
            Находите исполнителей, публикуйте услуги и ведите сделки в одном месте — с модерацией и встроенным чатом.
          </p>

          <div className="mt-8 grid gap-3">
            {features.slice(0, 2).map(({ Icon, title, desc }) => (
              <div key={title} className="flex gap-3 p-3.5 rounded-2xl" style={{ backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.16)" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(255,255,255,0.18)" }}>
                  <Icon size={18} color="#FFFFFF" />
                </div>
                <div>
                  <div style={{ color: "#FFFFFF", fontWeight: 600, fontSize: "0.88rem", marginBottom: 2 }}>{title}</div>
                  <div style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.78rem", lineHeight: 1.45 }}>{desc}</div>
                </div>
              </div>
            ))}
            <div className="grid gap-3 lg:hidden">
              {features.slice(2).map(({ Icon, title, desc }) => (
                <div key={title} className="flex gap-3 p-3.5 rounded-2xl" style={{ backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.16)" }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(255,255,255,0.18)" }}>
                    <Icon size={18} color="#FFFFFF" />
                  </div>
                  <div>
                    <div style={{ color: "#FFFFFF", fontWeight: 600, fontSize: "0.88rem", marginBottom: 2 }}>{title}</div>
                    <div style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.78rem", lineHeight: 1.45 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="relative z-10 mt-auto pt-8" style={{ color: "rgba(255,255,255,0.72)", fontSize: "0.72rem" }}>© 2026 {BRAND}</p>
      </div>

      {/* Центр — форма */}
      <div className="relative flex flex-col items-center justify-center px-4 py-10 sm:px-8 lg:min-h-screen" style={{ backgroundColor: "#F7FAFF" }}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56" style={{ background: "radial-gradient(ellipse at top, rgba(61,99,245,0.10), transparent 70%)" }} />


        <div
          className="w-full max-w-md rounded-2xl border border-border overflow-hidden"
          style={{ backgroundColor: "#FFFFFF", boxShadow: "0 8px 30px rgba(22,72,132,0.08)" }}
        >
          <div className="px-6 pt-7 pb-2 text-center sm:px-8">
            <h2
              style={{
                fontFamily: "'Manrope', sans-serif",
                color: "#0F172A",
                fontSize: "1.35rem",
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Добро пожаловать
            </h2>
            <p style={{ color: "#64748B", fontSize: "0.85rem" }}>Войдите или создайте аккаунт</p>
          </div>

          {registered && (
            <div
              className="mx-6 sm:mx-8 mt-4 px-3.5 py-3 rounded-xl text-center"
              style={{ backgroundColor: "rgba(76,175,80,0.12)", color: "#2e7d32", fontSize: "0.82rem", lineHeight: 1.5 }}
            >
              ✓ Регистрация успешна! На email <strong>{registeredEmail}</strong> отправлено письмо с подтверждением.
              Подтвердите email и войдите.
            </div>
          )}

          {/* Табы */}
          <div className="px-6 sm:px-8 mt-5">
            <div className="flex p-1 rounded-xl" style={{ backgroundColor: "#F1F5F9" }}>
              {(["login", "register"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTab(t);
                    setError("");
                    setRegistered(false);
                    setEmailNotVerified(false);
                    setResendInfo("");
                  }}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
                  style={{
                    backgroundColor: tab === t ? "#3D63F5" : "transparent",
                    color: tab === t ? "#FFFFFF" : "#64748B",
                    border: "none",
                    cursor: "pointer",
                    backgroundImage: (tab === t) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                  }}
                >
                  {t === "login" ? "Вход" : "Регистрация"}
                </button>
              ))}
            </div>
          </div>

          <div className="px-6 sm:px-8 py-5">
            {error && (
              <div
                className="mb-4 px-3.5 py-2.5 rounded-xl"
                style={{
                  backgroundColor: "rgba(192,57,43,0.08)",
                  border: "1px solid rgba(192,57,43,0.2)",
                  color: "#c0392b",
                  fontSize: "0.82rem",
                }}
              >
                {error}
                {emailNotVerified && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendBusy}
                    className="mt-3 w-full py-2 rounded-lg text-xs font-semibold"
                    style={{
                      backgroundColor: "#3D63F5",
                      color: "#FFFFFF",
                      border: "none",
                      cursor: resendBusy ? "wait" : "pointer",
                      opacity: resendBusy ? 0.7 : 1,
                      backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                    }}
                  >
                    {resendBusy ? "Отправка письма…" : "Отправить письмо повторно"}
                  </button>
                )}
              </div>
            )}

            {resendInfo && (
              <div
                className="mb-4 px-3.5 py-2.5 rounded-xl"
                style={{
                  backgroundColor: "rgba(76,175,80,0.12)",
                  border: "1px solid rgba(76,175,80,0.25)",
                  color: "#2e7d32",
                  fontSize: "0.82rem",
                  lineHeight: 1.5,
                }}
              >
                ✓ {resendInfo}
              </div>
            )}

            {tab === "login" && (
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label style={labelStyle}>
                    Email <span style={{ color: "#3D63F5" }}>*</span>
                  </label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    style={inputStyle}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label style={{ ...labelStyle, marginBottom: 0 }}>
                      Пароль <span style={{ color: "#3D63F5" }}>*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: "0.73rem" }}
                    >
                      {showPass ? "скрыть" : "показать"}
                    </button>
                  </div>
                  <input
                    type={showPass ? "text" : "password"}
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Ваш пароль"
                    required
                    style={inputStyle}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      style={{ width: 15, height: 15, accentColor: "#3D63F5" }}
                    />
                    <span style={{ fontSize: "0.8rem", color: "#475569" }}>Запомнить меня</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onNavigate("forgot-password")}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#3D63F5", fontSize: "0.8rem", fontWeight: 500 }}
                  >
                    Забыли пароль?
                  </button>
                </div>
                <button type="submit" disabled={busy} style={primaryBtn(!busy)}>
                  {busy ? "Вход…" : "Войти"}
                </button>
              </form>
            )}

            {tab === "register" && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label style={labelStyle}>
                      Имя <span style={{ color: "#3D63F5" }}>*</span>
                    </label>
                    <input
                      value={regFirst}
                      onChange={(e) => setRegFirst(e.target.value)}
                      placeholder="Имя"
                      required
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>
                      Фамилия <span style={{ color: "#3D63F5" }}>*</span>
                    </label>
                    <input
                      value={regLast}
                      onChange={(e) => setRegLast(e.target.value)}
                      placeholder="Фамилия"
                      required
                      style={inputStyle}
                    />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>
                    Email <span style={{ color: "#3D63F5" }}>*</span>
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    style={inputStyle}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label style={{ ...labelStyle, marginBottom: 0 }}>
                      Пароль <span style={{ color: "#3D63F5" }}>*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: "0.73rem" }}
                    >
                      {showPass ? "скрыть" : "показать"}
                    </button>
                  </div>
                  <input
                    type={showPass ? "text" : "password"}
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    placeholder="Минимум 6 символов"
                    required
                    style={inputStyle}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label style={{ ...labelStyle, marginBottom: 0 }}>
                      Повторите пароль <span style={{ color: "#3D63F5" }}>*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPass2(!showPass2)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: "0.73rem" }}
                    >
                      {showPass2 ? "скрыть" : "показать"}
                    </button>
                  </div>
                  <input
                    type={showPass2 ? "text" : "password"}
                    value={regPass2}
                    onChange={(e) => setRegPass2(e.target.value)}
                    placeholder="Повторите пароль"
                    required
                    style={{
                      ...inputStyle,
                      borderColor: regPass2 && regPass !== regPass2 ? "#c0392b" : "#D8DEE9",
                    }}
                  />
                  {regPass2 && regPass !== regPass2 && (
                    <p style={{ fontSize: "0.72rem", color: "#c0392b", marginTop: 4 }}>Пароли не совпадают</p>
                  )}
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    style={{ width: 16, height: 16, marginTop: 2, accentColor: "#3D63F5", flexShrink: 0 }}
                  />
                  <span style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.5 }}>
                    Я принимаю{" "}
                    <button
                      type="button"
                      onClick={() => onNavigate("terms")}
                      style={{ background: "none", border: "none", color: "#3D63F5", cursor: "pointer", textDecoration: "underline", padding: 0, fontSize: "inherit" }}
                    >
                      Пользовательское соглашение
                    </button>{" "}
                    и{" "}
                    <button
                      type="button"
                      onClick={() => onNavigate("privacy")}
                      style={{ background: "none", border: "none", color: "#3D63F5", cursor: "pointer", textDecoration: "underline", padding: 0, fontSize: "inherit" }}
                    >
                      Политику конфиденциальности
                    </button>
                  </span>
                </label>

                <button type="submit" disabled={!agree} style={primaryBtn(agree)}>
                  Создать аккаунт
                </button>
              </form>
            )}

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px" style={{ backgroundColor: "#E2E8F0" }} />
              <span style={{ fontSize: "0.73rem", color: "#94A3B8" }}>или</span>
              <div className="flex-1 h-px" style={{ backgroundColor: "#E2E8F0" }} />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                backgroundColor: "#FFFFFF",
                color: "#0F172A",
                border: "1.5px solid #D8DEE9",
                cursor: "pointer",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Войти через Google
            </button>

            <div
              className="mt-4 flex gap-2 items-start p-3 rounded-xl overflow-hidden relative"
              style={{ backgroundImage: `url(${safetyBg})`, backgroundSize: "cover", backgroundPosition: "center", border: "1px solid rgba(61,99,245,0.18)" }}
            >
              <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(255,255,255,0.62)" }} />
              <ShieldCheck size={14} style={{ color: "#164884", flexShrink: 0, marginTop: 2, position: "relative" }} />
              <p style={{ fontSize: "0.72rem", color: "#1E3A5F", lineHeight: 1.55, margin: 0, position: "relative", fontWeight: 500 }}>
                Рекомендуем обсуждать условия сделки во встроенном чате платформы.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 justify-center">
          {[
            { label: "FAQ", page: "faq" },
            { label: "Соглашение", page: "terms" },
            { label: "Конфиденциальность", page: "privacy" },
          ].map(({ label, page }) => (
            <button
              key={page}
              type="button"
              onClick={() => onNavigate(page as any)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#64748B",
                fontSize: "0.78rem",
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="mt-5 text-sm font-medium"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#3D63F5",
          }}
        >
          ← Вернуться на главную (смотреть объявления без входа)
        </button>

        {/* Доп. информация, чтобы страница была информативнее и отличалась */}
        <div className="w-full max-w-md mt-8 space-y-4">
          <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
            <div className="p-4">
              <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", marginBottom: 10 }}>Почему удобно работать в {BRAND}</p>
              <div className="grid gap-2.5">
                {[
                  { Icon: ShieldCheck, text: "Публикации проходят модерацию, а профили и отзывы помогают выбрать исполнителя." },
                  { Icon: MessageCircle, text: "Договорённости и файлы удобно вести в одном чате прямо на платформе." },
                  { Icon: Clock, text: "Быстрый старт: разместите заказ или услугу за пару минут и получайте отклики." },
                ].map(({ Icon, text }) => (
                  <div key={text} className="flex gap-2.5 items-start">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(61,99,245,0.08)" }}>
                      <Icon size={14} color="#3D63F5" />
                    </div>
                    <p style={{ fontSize: "0.74rem", color: "#475569", lineHeight: 1.55, margin: 0 }}>{text}</p>
                  </div>
                ))}
              </div>
            </div>
            <img src={footerStripe} alt="" style={{ width: "100%", height: 10, objectFit: "fill", display: "block" }} />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { Icon: Users, label: "Профили с портфолио" },
              { Icon: Star, label: "Отзывы и рейтинг" },
              { Icon: ShieldCheck, label: "Понятные правила" },
            ].map(({ Icon, label }) => (
              <div key={label} className="rounded-xl border p-3 text-center" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                <Icon size={16} color="#3D63F5" style={{ margin: "0 auto 6px" }} />
                <p style={{ fontSize: "0.68rem", color: "#334155", lineHeight: 1.35, margin: 0, fontWeight: 500 }}>{label}</p>
              </div>
            ))}
          </div>

          <p style={{ fontSize: "0.7rem", color: "#64748B", lineHeight: 1.6, textAlign: "center", margin: 0 }}>
            {BRAND} — площадка для заказов и услуг в Беларуси. Все расчёты и бюджеты указываются в BYN. При возникновении вопросов команда поддержки доступна через чат.
          </p>
        </div>

        <p className="mt-6 lg:hidden" style={{ fontSize: "0.7rem", color: "#94A3B8" }}>
          © 2026 {BRAND}
        </p>

      </div>

      {/* Правая часть — продолжение бренда/фона */}
      <div
        className="relative order-3 hidden lg:flex flex-col justify-center p-6 sm:p-8 lg:p-10 xl:p-12 overflow-hidden lg:sticky lg:top-0 lg:h-screen"
        style={{ backgroundImage: `url(${authBg})`, backgroundSize: "cover", backgroundPosition: "right center" }}
      >
        <Snowfall count={35} opacity={0.55} />
        <div className="absolute rounded-full pointer-events-none" style={{ top: 40, left: -30, width: 220, height: 220, background: "rgba(255,255,255,0.07)" }} />
        <div className="absolute rounded-full pointer-events-none" style={{ bottom: 60, right: 20, width: 160, height: 160, background: "rgba(255,255,255,0.06)" }} />

        <div className="relative z-10 max-w-md lg:ml-auto w-full">
          <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", marginBottom: 14, textTransform: "uppercase" }}>Возможности платформы</p>
          <div className="grid gap-3">
            {features.slice(2).map(({ Icon, title, desc }) => (
              <div key={title} className="flex gap-3 p-3.5 rounded-2xl" style={{ backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.16)" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(255,255,255,0.18)" }}>
                  <Icon size={18} color="#FFFFFF" />
                </div>
                <div>
                  <div style={{ color: "#FFFFFF", fontWeight: 600, fontSize: "0.88rem", marginBottom: 2 }}>{title}</div>
                  <div style={{ color: "rgba(255,255,255,0.78)", fontSize: "0.78rem", lineHeight: 1.45 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 rounded-2xl" style={{ backgroundColor: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.16)" }}>
            <p style={{ color: "#FFFFFF", fontSize: "0.82rem", fontWeight: 600, marginBottom: 8 }}>Для заказчиков и исполнителей</p>
            <p style={{ color: "rgba(255,255,255,0.82)", fontSize: "0.76rem", lineHeight: 1.6, margin: 0 }}>
              Публикуйте задачи, находите специалистов, обсуждайте детали в чате и собирайте отзывы после сделок — всё в одном сервисе.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
