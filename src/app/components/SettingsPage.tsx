import { useState, useRef } from "react";
import { Camera, Eye, EyeOff, Shield, FileText, ChevronRight } from "lucide-react";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import type { AppProps } from "../types";
import { BELARUS_CITIES } from "../constants";
import { useAuth } from "../../context/AuthContext";
import { compressImage } from "../utils/files";
export default function SettingsPage({ currentUser, onUpdateUser, onLogout, onNavigate }: AppProps) {
  const [tab, setTab] = useState<"profile" | "security" | "notifications" | "privacy">("profile");
 const { currentUser: firebaseUser } = useAuth();
const isGoogleUser = firebaseUser?.providerData?.some(p => p.providerId === 'google.com') || false;
  const [form, setForm] = useState({
    firstName: currentUser?.firstName ?? "",
    lastName:  currentUser?.lastName  ?? "",
    bio:       currentUser?.bio       ?? "",
    city:      currentUser?.city      ?? "",
    phone:     currentUser?.phone     ?? "",
  });
  const [saved, setSaved] = useState(false);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [newPass2, setNewPass2] = useState("");
  const [passError, setPassError] = useState("");
  const [passSaved, setPassSaved] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!currentUser) return null;

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const avatar = await compressImage(file, 300, 0.8, 120_000);
      const ok = await onUpdateUser({ avatar });
      if (ok === false) return;
    } catch (err: any) {
      alert(err?.message || "Не удалось загрузить аватар.");
    }
  };

  const handleSaveProfile = async () => {
    const ok = await onUpdateUser({ ...form });
    if (ok === false) return;
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const [passBusy, setPassBusy] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    if (passBusy) return;
    if (!oldPass) { setPassError("Введите текущий пароль."); return; }
    if (newPass.length < 6) { setPassError("Новый пароль должен содержать минимум 6 символов."); return; }
    if (newPass !== newPass2) { setPassError("Пароли не совпадают."); return; }
    const user = firebaseUser;
    const email = user?.email || currentUser.email;
    if (!user || !email) { setPassError("Не найдена сессия Firebase Auth. Войдите в аккаунт заново."); return; }
    setPassBusy(true);
    try {
      const credential = EmailAuthProvider.credential(email, oldPass);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPass);
      setOldPass(""); setNewPass(""); setNewPass2("");
      setPassSaved(true);
      setTimeout(() => setPassSaved(false), 2500);
    } catch (err: any) {
      switch (err?.code) {
        case "auth/wrong-password":
        case "auth/invalid-credential":
          setPassError("Неверный текущий пароль.");
          break;
        case "auth/weak-password":
          setPassError("Слишком слабый пароль. Минимум 6 символов.");
          break;
        case "auth/requires-recent-login":
          setPassError("Требуется повторный вход. Выйдите из аккаунта, войдите с текущим паролем и повторите смену.");
          break;
        default:
          setPassError(err?.message || "Не удалось изменить пароль. Попробуйте позже.");
      }
    } finally {
      setPassBusy(false);
    }
  };

  const inputStyle: React.CSSProperties = { width: "100%", padding: "11px 14px", borderRadius: 11, border: "1.5px solid #E2E8F0", backgroundColor: "rgba(22,72,132,0.04)", color: "#0F172A", fontSize: "0.87rem", outline: "none", boxSizing: "border-box" };
  const labelStyle: React.CSSProperties = { display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#0F172A", marginBottom: 6 };
  const tabs = [["profile", "Профиль"], ["security", "Безопасность"], ["privacy", "Приватность"]] as const;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h2 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.3rem", marginBottom: 24 }}>Настройки</h2>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}>
        {tabs.map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className="flex-1 py-2 rounded-lg transition-all"
            style={{ backgroundColor: tab === key ? "#3D63F5" : "transparent", color: tab === key ? "#FFFFFF" : "#475569", fontSize: "0.83rem", fontWeight: tab === key ? 600 : 400 , backgroundImage: (tab === key) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl p-6 border border-border" style={{ backgroundColor: "#FFFFFF" }}>
        {/* Profile tab */}
        {tab === "profile" && (
          <div className="space-y-4">
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-2">
              <div className="relative">
                <div className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center" style={{ backgroundColor: currentUser.avatar ? "transparent" : "#3D63F5" }}>
                  {currentUser.avatar
                    ? <img src={currentUser.avatar} alt="" className="w-full h-full object-cover" />
                    : <span style={{ fontSize: "1.5rem", color: "#FFFFFF", fontWeight: 700 }}>
                        {`${currentUser.firstName?.[0] ?? ""}${currentUser.lastName?.[0] ?? ""}`.toUpperCase() || "?"}
                      </span>}
                </div>
                <button onClick={() => fileRef.current?.click()} className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center border-2" style={{ backgroundColor: "#FFFFFF", borderColor: "#F8FAFC" }}>
                  <Camera size={12} color="#FFFFFF" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </div>
              <div>
                <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0F172A" }}>Фото профиля</p>
                <p style={{ fontSize: "0.75rem", color: "#475569" }}>Формат изображения JPG, PNG </p>
              </div>
            </div>

            <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div>
                <label style={labelStyle}>Имя</label>
                <input value={form.firstName} onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))} placeholder="Ваше имя" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Фамилия</label>
                <input value={form.lastName} onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))} placeholder="Ваша фамилия" style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Город</label>
              <select value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} style={{ ...inputStyle, backgroundColor: "#FFFFFF" }}>
                <option value="">Не указан</option>
                {BELARUS_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Телефон</label>
              <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+375 XX XXX-XX-XX" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>О себе</label>
              <textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} placeholder="Расскажите о себе и своих интересах..." rows={4}
                style={{ ...inputStyle, resize: "vertical" } as React.CSSProperties} />
            </div>

            {saved && <div className="px-4 py-3 rounded-xl" style={{ backgroundColor: "rgba(76,175,80,0.12)", color: "#2e7d32", fontSize: "0.84rem" }}>✓ Изменения сохранены</div>}
            <button onClick={handleSaveProfile} className="w-full py-3 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontWeight: 600, fontSize: "0.9rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
              Сохранить изменения
            </button>
          </div>
        )}

        {/* Security tab */}
       {tab === "security" && (
  <div>
    {!isGoogleUser ? (
      <form onSubmit={handleChangePassword} className="space-y-4">
        <h3 style={{ color: "#0F172A", fontSize: "1rem", fontWeight: 600, marginBottom: 8 }}>Смена пароля</h3>
        {[
          { label: "Текущий пароль", val: oldPass, set: setOldPass, show: showOld, toggle: () => setShowOld(p => !p) },
          { label: "Новый пароль", val: newPass, set: setNewPass, show: showNew, toggle: () => setShowNew(p => !p) },
          { label: "Повторите новый пароль", val: newPass2, set: setNewPass2, show: showNew, toggle: () => {} },
        ].map(({ label, val, set, show, toggle }) => (
          <div key={label}>
            <label style={labelStyle}>{label}</label>
            <div className="relative">
              <input type={show ? "text" : "password"} value={val} onChange={e => set(e.target.value)} placeholder="••••••" style={{ ...inputStyle, paddingRight: 40 }} />
              <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#475569" }}>
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        ))}
        {passError && <div className="px-4 py-3 rounded-xl" style={{ backgroundColor: "rgba(192,57,43,0.1)", color: "#c0392b", fontSize: "0.83rem" }}>{passError}</div>}
        {passSaved && <div className="px-4 py-3 rounded-xl" style={{ backgroundColor: "rgba(76,175,80,0.12)", color: "#2e7d32", fontSize: "0.84rem" }}>✓ Пароль изменён</div>}
        <button type="submit" disabled={passBusy} className="w-full py-3 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontWeight: 600, fontSize: "0.9rem", opacity: passBusy ? 0.7 : 1 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
          {passBusy ? "Сохранение…" : "Сменить пароль"}
        </button>
        <hr style={{ borderColor: "#E2E8F0", marginTop: 8 }} />
        <div>
          <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0F172A", marginBottom: 4 }}>Email аккаунта</p>
          <p style={{ fontSize: "0.82rem", color: "#475569" }}>{currentUser?.email}</p>
        </div>
        <button type="button" onClick={onLogout} className="w-full py-3 rounded-xl border border-border" style={{ color: "#c0392b", fontSize: "0.88rem" }}>
          Выйти из аккаунта
        </button>
      </form>
    ) : (
      <div className="space-y-4">
        <div className="p-4 rounded-xl" style={{ backgroundColor: "rgba(108,140,255,0.08)" }}>
          <p style={{ fontSize: "0.85rem", color: "#0F172A" }}>
            Вы вошли через Google. Управление паролем осуществляется через ваш аккаунт Google.
          </p>
        </div>
        <hr style={{ borderColor: "#E2E8F0" }} />
        <div>
          <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0F172A", marginBottom: 4 }}>Email аккаунта</p>
          <p style={{ fontSize: "0.82rem", color: "#475569" }}>{currentUser?.email}</p>
        </div>
        <button type="button" onClick={onLogout} className="w-full py-3 rounded-xl border border-border" style={{ color: "#c0392b", fontSize: "0.88rem" }}>
          Выйти из аккаунта
        </button>
      </div>
    )}
  </div>
)}
        {/* Privacy tab */}
        {tab === "privacy" && (
          <div className="space-y-3">
            <p style={{ color: "#475569", fontSize: "0.84rem", lineHeight: 1.7, marginBottom: 12 }}>
              Управление блокировками пользователей и жалобами
            </p>

            <button
              onClick={() => onNavigate("blocked-users")}
              className="w-full flex items-center justify-between p-4 rounded-xl border border-border transition-all hover:shadow-md"
              style={{ backgroundColor: "#FFFFFF" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(192,57,43,0.1)" }}>
                  <Shield size={18} style={{ color: "#c0392b" }} />
                </div>
                <div className="text-left">
                  <p style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0F172A" }}>
                    Заблокированные пользователи
                  </p>
                  <p style={{ fontSize: "0.75rem", color: "#475569" }}>
                    {currentUser.blockedUsers?.length ?? 0} пользователей
                  </p>
                </div>
              </div>
              <ChevronRight size={18} style={{ color: "#475569" }} />
            </button>

            <button
              onClick={() => onNavigate("my-reports")}
              className="w-full flex items-center justify-between p-4 rounded-xl border border-border transition-all hover:shadow-md"
              style={{ backgroundColor: "#FFFFFF" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(108,140,255,0.1)" }}>
                  <FileText size={18} style={{ color: "#164884" }} />
                </div>
                <div className="text-left">
                  <p style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0F172A" }}>
                    Мои жалобы
                  </p>
                  <p style={{ fontSize: "0.75rem", color: "#475569" }}>
                    История обращений
                  </p>
                </div>
              </div>
              <ChevronRight size={18} style={{ color: "#475569" }} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
