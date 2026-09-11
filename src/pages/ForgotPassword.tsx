import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, CheckCircle, Eye, EyeOff, ArrowLeft } from "lucide-react";

type Step = "email" | "sent" | "newPassword" | "success";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (step === "success") {
      const start = Date.now();
      const duration = 2500;
      const frame = () => {
        const elapsed = Date.now() - start;
        const p = Math.min((elapsed / duration) * 100, 100);
        setProgress(p);
        if (p < 100) requestAnimationFrame(frame);
        else setTimeout(() => navigate("/auth"), 400);
      };
      requestAnimationFrame(frame);
    }
  }, [step, navigate]);

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    setStep("sent");
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword !== confirmPassword) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    setStep("success");
  };

  const mismatch = confirmPassword && newPassword !== confirmPassword;

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: "#F8F6FF" }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-10 justify-center">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#6F4BF2" }}>
            <span className="text-white font-bold font-display text-lg">D</span>
          </div>
          <span className="text-xl font-bold font-display" style={{ color: "#241C40" }}>Delora</span>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm" style={{ border: "1px solid #E8E4FA" }}>
          {/* Step: Email entry */}
          {step === "email" && (
            <>
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: "#F0EBFF" }}>
                  <Lock className="w-7 h-7" style={{ color: "#6F4BF2" }} />
                </div>
                <h1 className="text-2xl font-bold font-display mb-2" style={{ color: "#241C40" }}>
                  Восстановление пароля
                </h1>
                <p className="text-sm leading-relaxed" style={{ color: "#6B6B8A" }}>
                  Введите ваш email, и мы отправим ссылку для создания нового пароля
                </p>
              </div>

              <form onSubmit={handleSendEmail} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-medium mb-1.5 block" style={{ color: "#1A1A2E" }}>Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-purple-200"
                    style={{ borderColor: "#E8E4FA", backgroundColor: "#F8F6FF", color: "#1A1A2E" }}
                    placeholder="email@example.com"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !email}
                  className="w-full py-3.5 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: "#6F4BF2" }}
                >
                  {loading ? "Отправляем..." : "Отправить ссылку"}
                </button>
              </form>

              <button
                onClick={() => navigate("/auth")}
                className="mt-4 w-full flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors hover:opacity-70"
                style={{ color: "#6B6B8A" }}
              >
                <ArrowLeft className="w-4 h-4" /> Вернуться к входу
              </button>
            </>
          )}

          {/* Step: Email sent */}
          {step === "sent" && (
            <>
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: "#F0FFF6" }}>
                  <Mail className="w-7 h-7" style={{ color: "#2ECC71" }} />
                </div>
                <h1 className="text-2xl font-bold font-display mb-2" style={{ color: "#241C40" }}>
                  Письмо отправлено
                </h1>
                <p className="text-sm leading-relaxed mb-3" style={{ color: "#6B6B8A" }}>
                  Мы отправили ссылку для сброса пароля на адрес:
                </p>
                <p className="text-sm font-semibold px-3 py-1.5 rounded-lg" style={{ backgroundColor: "#F0EBFF", color: "#6F4BF2" }}>
                  {email}
                </p>
                <div className="mt-4 px-4 py-3 rounded-xl text-xs text-left leading-relaxed" style={{ backgroundColor: "#F8F6FF", color: "#6B6B8A" }}>
                  Не получили письмо? Проверьте папку «Спам» или убедитесь, что вы указали правильный адрес.
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setStep("newPassword")}
                  className="w-full py-3.5 rounded-xl font-semibold text-white transition-all hover:opacity-90"
                  style={{ backgroundColor: "#6F4BF2" }}
                >
                  Создать новый пароль
                </button>
                <button
                  onClick={() => navigate("/auth")}
                  className="w-full py-3 flex items-center justify-center gap-2 text-sm font-medium rounded-xl transition-colors"
                  style={{ color: "#6B6B8A" }}
                >
                  <ArrowLeft className="w-4 h-4" /> Вернуться к входу
                </button>
              </div>
            </>
          )}

          {/* Step: New password */}
          {step === "newPassword" && (
            <>
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: "#F0EBFF" }}>
                  <Lock className="w-7 h-7" style={{ color: "#6F4BF2" }} />
                </div>
                <h1 className="text-2xl font-bold font-display mb-2" style={{ color: "#241C40" }}>
                  Новый пароль
                </h1>
                <p className="text-sm" style={{ color: "#6B6B8A" }}>
                  Придумайте надёжный пароль для вашего аккаунта
                </p>
              </div>

              <form onSubmit={handleSavePassword} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-medium mb-1.5 block" style={{ color: "#1A1A2E" }}>Новый пароль</label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border text-sm outline-none pr-12 transition-all focus:ring-2 focus:ring-purple-200"
                      style={{ borderColor: "#E8E4FA", backgroundColor: "#F8F6FF", color: "#1A1A2E" }}
                      placeholder="Минимум 8 символов"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 hover:opacity-70" style={{ color: "#6B6B8A" }}>
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium mb-1.5 block" style={{ color: "#1A1A2E" }}>Повторите пароль</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border text-sm outline-none pr-12 transition-all focus:ring-2 focus:ring-purple-200"
                      style={{
                        borderColor: mismatch ? "#E74C3C" : confirmPassword && !mismatch ? "#2ECC71" : "#E8E4FA",
                        backgroundColor: "#F8F6FF",
                        color: "#1A1A2E",
                      }}
                      placeholder="••••••••"
                    />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 hover:opacity-70" style={{ color: "#6B6B8A" }}>
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {mismatch && (
                    <p className="text-xs mt-1" style={{ color: "#E74C3C" }}>Пароли не совпадают</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || !newPassword || !!mismatch || !confirmPassword}
                  className="w-full py-3.5 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: "#6F4BF2" }}
                >
                  {loading ? "Сохраняем..." : "Сохранить пароль"}
                </button>
              </form>
            </>
          )}

          {/* Step: Success */}
          {step === "success" && (
            <div className="flex flex-col items-center text-center py-4">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                style={{ backgroundColor: "#F0FFF6" }}>
                <CheckCircle className="w-10 h-10" style={{ color: "#2ECC71" }} />
              </div>
              <h1 className="text-2xl font-bold font-display mb-2" style={{ color: "#241C40" }}>
                Пароль изменён!
              </h1>
              <p className="text-sm mb-8" style={{ color: "#6B6B8A" }}>
                Ваш пароль успешно обновлён. Сейчас вы будете перенаправлены на страницу входа.
              </p>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "#E8E4FA" }}>
                <div
                  className="h-full rounded-full transition-none"
                  style={{ width: `${progress}%`, backgroundColor: "#2ECC71" }}
                />
              </div>
              <p className="text-xs mt-3" style={{ color: "#6B6B8A" }}>Перенаправление...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
