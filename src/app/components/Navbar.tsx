import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Bell, MessageCircle, User, Plus, Menu, X, ArrowLeftRight,
  FileText, Tag, Bookmark, HeadphonesIcon, HelpCircle, Settings,
  LogOut, Shield, Ban, Heart
} from "lucide-react";
import type { AppProps, Page } from "../types";
import { BRAND } from "../constants";
import logo from "../../assets/logo.png";
import { useLang } from "../i18n";
export default function Navbar({ 
  currentUser, 
  currentPage, 
  unreadCount, 
  onNavigate, 
  onLogout, 
  requireAuth, 
  isAdmin, 
  canSwitchAdminMode = false,
  adminViewAsUser = false,
  onToggleAdminViewAsUser,
  totalUnreadMessages = 0, 
  wishlistNewCount = 0 
}: AppProps) {
  const nav = (page: Page) => onNavigate(page);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLang();
  const routerNavigate = useNavigate();

  const handleCreateListing = () => {
    if (requireAuth) requireAuth(() => nav("create"));
    else nav("create");
  };
  const handleChat = () => {
    if (requireAuth) requireAuth(() => nav("chat"));
    else nav("chat");
  };
  const handleProfile = () => {
    if (requireAuth) requireAuth(() => nav("profile"));
    else nav("profile");
  };
  const handleFavorites = () => {
    nav("favorites");
  };
  const handleNotifications = () => {
    if (requireAuth) requireAuth(() => nav("notifications"));
    else nav("notifications");
  };
  const handleMyReports = () => {
    if (requireAuth) requireAuth(() => nav("my-reports"));
    else nav("my-reports");
  };
  const handleBlockedUsers = () => {
    if (requireAuth) requireAuth(() => nav("blocked-users"));
    else nav("blocked-users");
  };

  // Закрываем меню при клике на любой пункт
  const closeMenu = () => setMobileOpen(false);

  return (
    <header style={{ backgroundColor: "#FFFFFF", borderBottom: "1px solid #D8DEE9" }} className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-3 h-16">

          {/* Logo */}
          <button onClick={() => nav("home")} className="flex items-center gap-2 shrink-0">
            <img src={logo} alt="Логотип" className="w-9 h-9 object-contain" />
            <div>
              <div style={{ fontFamily: "'Manrope', sans-serif", color: "#164884", fontSize: "1.1rem", fontWeight: 700, lineHeight: 1 }}>{BRAND}</div>
              <div style={{ color: "#64748B", fontSize: "0.55rem", letterSpacing: "0.1em", lineHeight: 1 }}>{t("slogan")}</div>
            </div>
          </button>

          {/* Language switcher */}
          <div
            className="hidden md:flex items-center shrink-0"
            role="group"
            aria-label="Язык интерфейса"
            style={{
              backgroundColor: "rgba(22,72,132,0.05)",
              border: "1.5px solid #D8DEE9",
              borderRadius: 12,
              padding: 3,
              gap: 2,
            }}
          >
            {(["ru", "by"] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={active}
                  title={code === "ru" ? "Русский язык" : "Беларуская мова"}
                  className="px-2.5 py-1 text-xs font-semibold transition-all"
                  style={{
                    borderRadius: 9,
                    backgroundColor: active ? "#3D63F5" : "transparent",
                    color: active ? "#FFFFFF" : "#164884",
                    fontFamily: "'Manrope', sans-serif",
                    cursor: "pointer",
                  }}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Пустое место */}
          <div className="flex-1" />
          <div className="flex-1 lg:hidden"></div>

          {/* Right actions – десктоп */}
          <div className="hidden md:flex items-center gap-1">
            <button onClick={handleNotifications} className="relative p-2.5 rounded-xl"
              style={{ backgroundColor: currentPage === "notifications" ? "#E2E8F0" : "transparent", color: "#164884" }}>
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: "#3D63F5", fontSize: "0.58rem", color: "#FFFFFF" }}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            <button onClick={handleChat} className="relative p-2.5 rounded-xl"
              style={{ backgroundColor: currentPage === "chat" ? "#E2E8F0" : "transparent", color: "#164884" }}>
              <MessageCircle size={18} />
              {totalUnreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: "#3D63F5", fontSize: "0.58rem", color: "#FFFFFF" }}>
                  {totalUnreadMessages > 9 ? "9+" : totalUnreadMessages}
                </span>
              )}
            </button>
            <button onClick={handleProfile}
              className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ backgroundColor: currentPage === "profile" ? "#E2E8F0" : "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.83rem" }}>
              {currentUser?.avatar ? (
                <img src={currentUser.avatar} className="w-5 h-5 rounded-full object-cover" alt="" />
              ) : (
                <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: "#3D63F5", fontSize: "0.65rem", color: "#FFFFFF", fontWeight: 600 }}>
                  {currentUser?.firstName?.[0]?.toUpperCase() || currentUser?.email?.[0]?.toUpperCase() || "?"}
                </div>
              )}
              <span className="hidden lg:block max-w-24 truncate">
                {currentUser ? (currentUser.firstName || currentUser.email.split("@")[0]) : t("cabinet")}
              </span>
            </button>
            <button 
              onClick={() => {
                if (window.confirm("Вы уверены, что хотите выйти?")) {
                  onLogout?.();
                }
              }} 
              className="p-2.5 rounded-xl" 
              title="Выйти" 
              style={{ color: "#64748B" }}
            >
              <LogOut size={16} />
            </button>
          </div>

          {/* Admin mode switcher + link – только для админов */}
          {(canSwitchAdminMode || isAdmin) && (
            <div className="hidden md:flex items-center gap-2 shrink-0">
              {canSwitchAdminMode && (
                <div
                  role="group"
                  aria-label="Режим работы сайта"
                  title="Переключение между режимом администратора и обычного пользователя"
                  className="flex items-center shrink-0"
                  style={{
                    backgroundColor: "rgba(22,72,132,0.05)",
                    border: "1.5px solid #D8DEE9",
                    borderRadius: 12,
                    padding: 3,
                    gap: 2,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleAdminViewAsUser?.(false)}
                    aria-pressed={!adminViewAsUser}
                    title="Режим администратора"
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold transition-all"
                    style={{
                      borderRadius: 9,
                      backgroundColor: !adminViewAsUser ? "#3D63F5" : "transparent",
                      backgroundImage: !adminViewAsUser ? "var(--btn-bg)" : "none",
                      backgroundSize: "100% 100%",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      color: !adminViewAsUser ? "#FFFFFF" : "#164884",
                      fontFamily: "'Manrope', sans-serif",
                      cursor: "pointer",
                    }}
                  >
                    <Shield size={13} />
                    <span className="hidden lg:inline">Админ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleAdminViewAsUser?.(true)}
                    aria-pressed={adminViewAsUser}
                    title="Режим обычного пользователя"
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold transition-all"
                    style={{
                      borderRadius: 9,
                      backgroundColor: adminViewAsUser ? "#3D63F5" : "transparent",
                      backgroundImage: adminViewAsUser ? "var(--btn-bg)" : "none",
                      backgroundSize: "100% 100%",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      color: adminViewAsUser ? "#FFFFFF" : "#164884",
                      fontFamily: "'Manrope', sans-serif",
                      cursor: "pointer",
                    }}
                  >
                    <User size={13} />
                    <span className="hidden lg:inline">Пользователь</span>
                  </button>
                </div>
              )}
              {isAdmin && (
                <button onClick={() => nav("admin")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl shrink-0"
                  style={{ backgroundColor: currentPage === "admin" ? "rgba(108,140,255,0.5)" : "rgba(108,140,255,0.25)", color: "#164884", fontSize: "0.86rem" }}>
                  <Shield size={16} />
                  <span>Админ-панель</span>
                </button>
              )}
            </div>
          )}

          {/* Форма объявлений */}
          <button onClick={handleCreateListing}
            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl shrink-0"
            style={{ backgroundColor: "#4F46E5", color: "#FFFFFF", fontSize: "0.86rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
            <Plus size={15} /> {t("create")}
          </button>

          {/* Бургер меню */}
         <div className="flex items-center gap-1 md:hidden">
  {/* Уведомления */}
  <button onClick={handleNotifications} className="relative p-2 rounded-xl" style={{ color: "#164884" }}>
    <Bell size={18} />
    {unreadCount > 0 && (
      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: "#3D63F5", fontSize: "0.58rem", color: "#FFFFFF" }}>
        {unreadCount > 9 ? "9+" : unreadCount}
      </span>
    )}
  </button>
  {/* Бургер */}
  <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg" style={{ color: "#164884" }}>
    {mobileOpen ? <X size={20} /> : <Menu size={20} />}
  </button>
</div>

        </div>
      </div>

      {/* ============================================================ */}
      {/* МОБИЛЬНОЕ МЕНЮ*/}
      {/* ============================================================ */}
      {mobileOpen && (
        <>
          {/* Затемняющий фон */}
          <div 
            className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 md:hidden"
            onClick={closeMenu}
          />
          
          {/* Само меню */}
          <div 
            className="fixed top-16 left-0 right-0 bottom-0 z-50 overflow-y-auto md:hidden"
            style={{ backgroundColor: "#FFFFFF", borderBottom: "1px solid #D8DEE9" }}
          >
            <div className="px-4 py-4 space-y-1 pb-32">
              
              {/* Language in mobile menu */}
              <div className="px-3 py-2">
                <div
                  className="flex items-center"
                  role="group"
                  aria-label="Язык интерфейса"
                  style={{
                    backgroundColor: "rgba(22,72,132,0.05)",
                    border: "1.5px solid #D8DEE9",
                    borderRadius: 12,
                    padding: 3,
                    gap: 4,
                  }}
                >
                  {(["ru", "by"] as const).map((code) => {
                    const active = lang === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLang(code)}
                        aria-pressed={active}
                        className="flex-1 py-2 text-sm font-semibold transition-all"
                        style={{
                          borderRadius: 9,
                          backgroundColor: active ? "#3D63F5" : "transparent",
                          color: active ? "#FFFFFF" : "#164884",
                          fontFamily: "'Manrope', sans-serif",
                        }}
                      >
                        {code.toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Основные пункты меню */}
              <button onClick={() => { nav("home"); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <FileText size={16} /> {t("allListings")}
              </button>
              <button onClick={() => { nav("categories"); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <Tag size={16} /> {t("categories")}
              </button>
              <button onClick={() => { handleChat(); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <MessageCircle size={16} /> {t("chats")}
                {totalUnreadMessages > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 rounded-full text-xs" style={{ backgroundColor: "#3D63F5", color: "#164884" }}>
                    {totalUnreadMessages > 99 ? "99+" : totalUnreadMessages}
                  </span>
                )}
              </button>
              <button onClick={() => { handleNotifications(); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <Bell size={16} /> {t("notifications")}
                {unreadCount > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 rounded-full text-xs" style={{ backgroundColor: "#3D63F5", color: "#164884" }}>
                    {unreadCount}
                  </span>
                )}
              </button>
              <button onClick={() => { handleFavorites(); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <Bookmark size={16} /> {t("favorites")}
              </button>
              <button onClick={() => { nav("support"); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <HeadphonesIcon size={16} /> {t("support")}
              </button>
              <button onClick={() => { nav("faq"); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <HelpCircle size={16} /> FAQ
              </button>
              <button onClick={() => { nav("settings"); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <Settings size={16} /> {t("settings")}
              </button>

              <div className="border-t border-border my-2"></div>

              {/* Профиль и личные разделы */}
              <button onClick={() => { handleProfile(); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <User size={16} /> Мой профиль
              </button>
              <button onClick={() => { handleMyReports(); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <FileText size={16} /> {t("myReports")}
              </button>
              <button onClick={() => { handleBlockedUsers(); closeMenu(); }} 
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#164884", fontSize: "0.88rem" }}>
                <Ban size={16} /> {t("blocked")}
              </button>

              {canSwitchAdminMode && (
                <div
                  role="group"
                  aria-label="Режим работы сайта"
                  className="flex items-center mx-3 my-2"
                  style={{
                    backgroundColor: "rgba(22,72,132,0.05)",
                    border: "1.5px solid #D8DEE9",
                    borderRadius: 12,
                    padding: 3,
                    gap: 4,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleAdminViewAsUser?.(false)}
                    aria-pressed={!adminViewAsUser}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-all"
                    style={{
                      borderRadius: 9,
                      backgroundColor: !adminViewAsUser ? "#3D63F5" : "transparent",
                      backgroundImage: !adminViewAsUser ? "var(--btn-bg)" : "none",
                      backgroundSize: "100% 100%",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      color: !adminViewAsUser ? "#FFFFFF" : "#164884",
                      fontFamily: "'Manrope', sans-serif",
                    }}
                  >
                    <Shield size={14} /> Админ
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleAdminViewAsUser?.(true)}
                    aria-pressed={adminViewAsUser}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-all"
                    style={{
                      borderRadius: 9,
                      backgroundColor: adminViewAsUser ? "#3D63F5" : "transparent",
                      backgroundImage: adminViewAsUser ? "var(--btn-bg)" : "none",
                      backgroundSize: "100% 100%",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      color: adminViewAsUser ? "#FFFFFF" : "#164884",
                      fontFamily: "'Manrope', sans-serif",
                    }}
                  >
                    <User size={14} /> Обычный пользователь
                  </button>
                </div>
              )}

              {isAdmin && (
                <button onClick={() => { nav("admin"); closeMenu(); }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left"
                  style={{ backgroundColor: "rgba(108,140,255,0.2)", color: "#164884", fontSize: "0.88rem" }}>
                  <Shield size={16} /> {t("admin")}
                </button>
              )}

              <button onClick={() => { handleCreateListing(); closeMenu(); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl"
                style={{ backgroundColor: "#3D63F5", color: "#164884", fontSize: "0.88rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                <Plus size={16} /> {t("createListing")}
              </button>

              <button onClick={() => { if (onLogout) onLogout(); closeMenu(); }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left"
                style={{ color: "#64748B", fontSize: "0.85rem" }}>
                <LogOut size={15} /> {t("logout")}
              </button>

              {/* Отступ снизу для удобства прокрутки */}
              <div className="h-8"></div>
            </div>
          </div>
        </>
      )}

      
    {/* ===== МОБИЛЬНОЕ НИЖНЕЕ МЕНЮ ===== */}
<div className="fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF] border-t border-[#E2E8F0] md:hidden">
  <div className="flex items-center justify-around h-16 px-2">
    
    {/* 1. Главная */}
    <button
      onClick={() => nav("home")}
      className="flex flex-col items-center justify-center flex-1 h-full relative"
    >
      <FileText size={20} color={currentPage === "home" ? "#164884" : "#0F172A"} />
      <span className={`text-xs mt-1 ${currentPage === "home" ? 'text-[#164884]' : 'text-[#64748B]'}`}>
        {t("home")}
      </span>
    </button>

    {/* 2. Категории */}
    <button
      onClick={() => nav("categories")}
      className="flex flex-col items-center justify-center flex-1 h-full relative"
    >
      <Tag size={20} color={currentPage === "categories" ? "#164884" : "#0F172A"} />
      <span className={`text-xs mt-1 ${currentPage === "categories" ? 'text-[#164884]' : 'text-[#64748B]'}`}>
        {t("categories")}
      </span>
    </button>

    {/* 3. Чаты с бейджем */}
    <button
      onClick={handleChat}
      className="flex flex-col items-center justify-center flex-1 h-full relative"
    >
      <MessageCircle size={20} color={currentPage === "chat" ? "#164884" : "#0F172A"} />
      {totalUnreadMessages > 0 && (
        <span className="absolute -top-1 right-1/4 min-w-[18px] h-[18px] rounded-full bg-[#3D63F5] text-[#FFFFFF] text-[10px] flex items-center justify-center px-1">
          {totalUnreadMessages > 99 ? '99+' : totalUnreadMessages}
        </span>
      )}
      <span className={`text-xs mt-1 ${currentPage === "chat" ? 'text-[#164884]' : 'text-[#64748B]'}`}>
        {t("chats")}
      </span>
    </button>

   {/* 4. Разместить */}
<button
  onClick={handleCreateListing}
  className="flex flex-col items-center justify-center flex-1 h-full relative"
>
  <div className="w-7 h-7 rounded-full bg-[#3D63F5] flex items-center justify-center">
    <Plus size={18} color="#FFFFFF" />
  </div>
  <span className="text-xs mt-1 text-[#64748B]">
    {t("create")}
  </span>
</button>

    {/* 5. Профиль */}
    <button
      onClick={handleProfile}
      className="flex flex-col items-center justify-center flex-1 h-full relative"
    >
      {currentUser?.avatar ? (
        <img src={currentUser.avatar} className="w-5 h-5 rounded-full object-cover" alt="" />
      ) : (
        <User size={20} color={currentPage === "profile" ? "#164884" : "#0F172A"} />
      )}
      <span className={`text-xs mt-1 ${currentPage === "profile" ? 'text-[#164884]' : 'text-[#64748B]'}`}>
        {t("profile")}
      </span>
    </button>

  </div>
</div>
    </header>
  );
}