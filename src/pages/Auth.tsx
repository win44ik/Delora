import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye, EyeOff, Check, Briefcase, Users, ShieldCheck, Star, MessageCircle,
  ArrowRight, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const advantages = [
  { icon: Users, text: "Тысячи заказов ежедневно от проверенных заказчиков" },
  { icon: ShieldCheck, text: "Безопасные сделки и защита оплаты для обеих сторон" },
  { icon: Star, text: "Рейтинговая система и отзывы от реальных клиентов" },
  { icon: MessageCircle, text: "Встроенный чат и инструменты для совместной работы" },
];

interface Notification {
  type: "success" | "error";
  message: string;
}

export default function Auth() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"client" | "freelancer">("client");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [agreed, setAgreed] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const showNotif = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      showNotif("error", "Заполните все поля");
      return;
    }
    setLoading(true);
    try {
      await login(loginEmail, loginPassword);
      navigate("/home");
    } catch {
      showNotif("error", "Неверный email или пароль");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !regEmail || !regPassword) {
      showNotif("error", "Заполните все обязательные поля");
      return;
    }
    if (regPassword !== confirmPassword) {
      showNotif("error", "Пароли не совпадают");
      return;
    }
    if (!agreed) {
      showNotif("error", "Необходимо принять условия использования");
      return;
    }
    setLoading(true);
    try {
      await register({ firstName, lastName, email: regEmail, password: regPassword, role });
      showNotif("success", "Аккаунт успешно создан! Добро пожаловать в Delora.");
      setTimeout(() => navigate("/home"), 1500);
    } catch {
      showNotif("error", "Ошибка при создании аккаунта. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch = confirmPassword && regPassword === confirmPassword;
  const passwordsMismatch = confirmPassword && regPassword !== confirmPassword;

  return (
    <div className="min-h-screen flex">
      {/* Left column */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 p-12"
        style={{ background: "linear-gradient(160deg, #241C40 0%, #6F4BF2 100%)" }}
      >
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: "rgba(205,242,126,0.2)", border: "1px solid rgba(205,242,126,0.3)" }}
            >
              <span className="text-2xl font-bold text-white font-display">D</span>
            </div>
            <span className="text-2xl font-bold text-white font-display">Delora</span>
          </div>

          {/* Slogan */}
          <div
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-6"
            style={{ backgroundColor: "#CDF27E", color: "#241C40" }}
          >
            Дело в радость
          </div>

          <h1 className="text-4xl font-bold leading-tight mb-5 text-white font-display">
            Фриланс-биржа,<br />где талант встречает<br />возможности
          </h1>

          <p className="text-base mb-12" style={{ color: "rgba(255,255,255,0.65)" }}>
            Присоединяйтесь к сообществу профессионалов и найдите идеального партнёра для вашего проекта.
          </p>

          <div className="flex flex-col gap-5">
            {advantages.map((a, i) => (
              <div key={i} className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: "rgba(205,242,126,0.15)", border: "1px solid rgba(205,242,126,0.2)" }}
                >
                  <a.icon className="w-5 h-5" style={{ color: "#CDF27E" }} />
                </div>
                <span className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.8)" }}>{a.text}</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => setTab("register")}
          className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-semibold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] mt-12"
          style={{ backgroundColor: "#CDF27E", color: "#241C40" }}
        >
          Начать работу <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Right column */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative" style={{ backgroundColor: "#F8F6FF" }}>
        {/* Notification */}
        {notification && (
          <div
            className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-lg z-50 w-[calc(100%-3rem)] max-w-sm transition-all"
            style={{
              backgroundColor: notification.type === "success" ? "#2ECC71" : "#E74C3C",
              color: "#fff",
            }}
          >
            {notification.type === "success" ? <Check className="w-4 h-4 shrink-0" /> : <X className="w-4 h-4 shrink-0" />}
            <span className="text-sm font-medium flex-1">{notification.message}</span>
            <button onClick={() => setNotification(null)}>
              <X className="w-4 h-4 opacity-70 hover:opacity-100" />
            </button>
          </div>
        )}

        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#6F4BF2" }}>
              <span className="text-white font-bold font-display">D</span>
            </div>
            <span className="text-xl font-bold font-display" style={{ color: "#241C40" }}>Delora</span>
          </div>

          <h2 className="text-3xl font-bold mb-1.5 font-display" style={{ color: "#241C40" }}>
            {tab === "login" ? "Добро пожаловать" : "Создать аккаунт"}
          </h2>
          <p className="text-sm mb-7" style={{ color: "#6B6B8A" }}>
            {tab === "login" ? "Войдите в свой аккаунт Delora" : "Зарегистрируйтесь — это займёт минуту"}
          </p>

          {/* Tabs */}
          <div className="flex rounded-2xl p-1 mb-7" style={{ backgroundColor: "#EBE7FA" }}>
            {(["login", "register"] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  backgroundColor: tab === t ? "#6F4BF2" : "transparent",
                  color: tab === t ? "#fff" : "#6B6B8A",
                  boxShadow: tab === t ? "0 2px 8px rgba(111,75,242,0.3)" : "none",
                }}
              >
                {t === "login" ? "Войти" : "Регистрация"}
              </button>
            ))}
          </div>

          {/* Login form */}
          {tab === "login" && (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <Field label="Email">
                <input
                  type="email"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-purple-200"
                  style={{ borderColor: "#E8E4FA", backgroundColor: "#fff", color: "#1A1A2E" }}
                  placeholder="email@example.com"
                />
              </Field>

              <Field label="Пароль">
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none pr-12 transition-all focus:ring-2 focus:ring-purple-200"
                    style={{ borderColor: "#E8E4FA", backgroundColor: "#fff", color: "#1A1A2E" }}
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors hover:opacity-70"
                    style={{ color: "#6B6B8A" }}>
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </Field>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <div
                    onClick={() => setRememberMe(!rememberMe)}
                    className="w-4 h-4 rounded flex items-center justify-center border transition-colors"
                    style={{
                      borderColor: rememberMe ? "#6F4BF2" : "#E8E4FA",
                      backgroundColor: rememberMe ? "#6F4BF2" : "#fff",
                    }}
                  >
                    {rememberMe && <Check className="w-2.5 h-2.5 text-white" />}
                  </div>
                  <span className="text-xs" style={{ color: "#6B6B8A" }}>Запомнить меня</span>
                </label>
                <a href="/forgot-password" className="text-xs font-medium hover:underline" style={{ color: "#6F4BF2" }}>
                  Забыли пароль?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white mt-1 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
                style={{ backgroundColor: "#6F4BF2", boxShadow: "0 4px 16px rgba(111,75,242,0.35)" }}
              >
                {loading ? "Входим..." : "Войти"}
              </button>

              <Divider />

              <GoogleButton />
            </form>
          )}

          {/* Register form */}
          {tab === "register" && (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Имя">
                  <input
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-purple-200"
                    style={{ borderColor: "#E8E4FA", backgroundColor: "#fff", color: "#1A1A2E" }}
                    placeholder="Елена"
                  />
                </Field>
                <Field label="Фамилия">
                  <input
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-purple-200"
                    style={{ borderColor: "#E8E4FA", backgroundColor: "#fff", color: "#1A1A2E" }}
                    placeholder="Смирнова"
                  />
                </Field>
              </div>

              <Field label="Email">
                <input
                  type="email"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-purple-200"
                  style={{ borderColor: "#E8E4FA", backgroundColor: "#fff", color: "#1A1A2E" }}
                  placeholder="email@example.com"
                />
              </Field>

              <Field label="Пароль">
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none pr-12 transition-all focus:ring-2 focus:ring-purple-200"
                    style={{ borderColor: "#E8E4FA", backgroundColor: "#fff", color: "#1A1A2E" }}
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 hover:opacity-70" style={{ color: "#6B6B8A" }}>
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </Field>

              <Field label="Повторите пароль">
                <div className="relative">
                  <input
                    type={showConfirmPass ? "text" : "password"}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none pr-12 transition-all focus:ring-2 focus:ring-purple-200"
                    style={{
                      borderColor: passwordsMismatch ? "#E74C3C" : passwordsMatch ? "#2ECC71" : "#E8E4FA",
                      backgroundColor: "#fff",
                      color: "#1A1A2E",
                    }}
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 hover:opacity-70" style={{ color: "#6B6B8A" }}>
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordsMismatch && (
                  <p className="text-xs mt-1" style={{ color: "#E74C3C" }}>Пароли не совпадают</p>
                )}
              </Field>

              {/* Role selection */}
              <div>
                <label className="text-xs font-medium mb-2.5 block" style={{ color: "#1A1A2E" }}>Я хочу</label>
                <div className="grid grid-cols-2 gap-3">
                  {([
                    { value: "client", label: "Заказывать", sub: "Размещать проекты", icon: Briefcase },
                    { value: "freelancer", label: "Выполнять", sub: "Брать заказы", icon: Users },
                  ] as const).map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRole(opt.value)}
                      className="p-4 rounded-2xl border-2 text-left transition-all hover:border-purple-300"
                      style={{
                        borderColor: role === opt.value ? "#6F4BF2" : "#E8E4FA",
                        backgroundColor: role === opt.value ? "#F0EBFF" : "#fff",
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <opt.icon className="w-4 h-4" style={{ color: role === opt.value ? "#6F4BF2" : "#6B6B8A" }} />
                        {role === opt.value && (
                          <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: "#6F4BF2" }}>
                            <Check className="w-2.5 h-2.5 text-white" />
                          </div>
                        )}
                      </div>
                      <p className="font-semibold text-sm" style={{ color: "#1A1A2E" }}>{opt.label}</p>
                      <p className="text-xs mt-0.5" style={{ color: "#6B6B8A" }}>{opt.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Agreement */}
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <div
                  onClick={() => setAgreed(!agreed)}
                  className="w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 mt-0.5"
                  style={{
                    borderColor: agreed ? "#6F4BF2" : "#E8E4FA",
                    backgroundColor: agreed ? "#6F4BF2" : "#fff",
                  }}
                >
                  {agreed && <Check className="w-2.5 h-2.5 text-white" />}
                </div>
                <span className="text-xs leading-relaxed" style={{ color: "#6B6B8A" }}>
                  Я принимаю{" "}
                  <span className="font-medium" style={{ color: "#6F4BF2" }}>условия использования</span>
                  {" "}и{" "}
                  <span className="font-medium" style={{ color: "#6F4BF2" }}>политику конфиденциальности</span>
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
                style={{ backgroundColor: "#6F4BF2", boxShadow: "0 4px 16px rgba(111,75,242,0.35)" }}
              >
                {loading ? "Создаём аккаунт..." : "Создать аккаунт"}
              </button>

              <Divider />
              <GoogleButton />
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium mb-1.5 block" style={{ color: "#1A1A2E" }}>{label}</label>
      {children}
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px" style={{ backgroundColor: "#E8E4FA" }} />
      <span className="text-xs" style={{ color: "#6B6B8A" }}>или</span>
      <div className="flex-1 h-px" style={{ backgroundColor: "#E8E4FA" }} />
    </div>
  );
}

function GoogleButton() {
  return (
    <button
      type="button"
      className="w-full py-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-3 transition-colors hover:bg-white"
      style={{ borderColor: "#E8E4FA", color: "#1A1A2E", backgroundColor: "#fff" }}
    >
      <svg viewBox="0 0 24 24" className="w-5 h-5">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Войти через Google
    </button>
  );
}
