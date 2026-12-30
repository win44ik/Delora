import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, FileText, ShieldCheck, Flag, MessageSquare,
  Bell, HeadphonesIcon, ChevronRight,
  CheckCircle, XCircle, Clock, ArrowLeft, Eye, Search, Activity,
  ArrowLeftRight, X, Menu, Ban, ChevronLeft, Send
} from "lucide-react";
import type { AppProps, AppReport, AppChat, AppListing, AppMessage } from "../types";
import { BRAND } from "../constants";
import logo from "../../assets/logo.png";

type IconType = React.ForwardRefExoticComponent<React.ComponentPropsWithoutRef<'svg'>>;
type AdminSection =
  | "dashboard" | "users" | "listings" | "moderation"
  | "complaints" | "chats" | "notifications"
  | "support" | "blocked";

const menuItems: { key: AdminSection; label: string; Icon: IconType }[] = [
  { key: "dashboard",     label: "Обзор биржи", Icon: LayoutDashboard },
  { key: "users",         label: "Пользователи",       Icon: Users },
  { key: "listings",      label: "Заказы и услуги",          Icon: FileText },
  { key: "blocked",       label: "Блокировки",         Icon: Ban },
  { key: "moderation",    label: "Модерация",           Icon: ShieldCheck },
  { key: "complaints",    label: "Жалобы",              Icon: Flag },
  { key: "chats",         label: "Чаты",                Icon: MessageSquare },
  { key: "notifications", label: "Уведомления",         Icon: Bell },
  { key: "support",       label: "Поддержка",           Icon: HeadphonesIcon },
];

const CATEGORY_LIST = [
  "Услуги для дома", "Ремонт", "Строительство", "Транспорт", "Образование",
  "Репетиторство", "IT и программирование", "Дизайн", "Фото и видео",
  "Красота и здоровье", "Спорт", "Музыка", "Животные", "Хобби", "Другое",
];

const FAQ_ITEMS = [
  { q: "Как разместить объявление?", a: "Нажмите кнопку «Разместить» в верхнем меню, заполните форму и отправьте на модерацию." },
  { q: "Сколько времени занимает модерация?", a: "Обычно от нескольких часов до одного рабочего дня." },
  { q: "Как связаться с другим пользователем?", a: "Используйте встроенный чат на странице объявления." },
  { q: "Для чего нужна платформа?", a: "Нет, платформа предназначена для фриланс-сотрудничества – обмена товарами и услугами." },
  { q: "Что делать, если объявление отклонено?", a: "Исправьте указанные в уведомлении недостатки и разместите объявление повторно." },
];

const ITEMS_PER_PAGE = {
  users: 5,
  listings: 6,
  moderation: 5,
  complaints: 5,
  chats: 5,
  notifications: 8,
  blocked: 5,
};

export default function AdminPage({
  listings, users, chats, allChats, notifications, reports = [],
  portfolioItems = [],
  onApproveListing, onRejectListing, onApprovePortfolio, onRejectPortfolio,
  onNavigate, onResolveReport,
  onUpdateReportStatus, onBlockUser, onSupportReply, onBlockChat, onMarkNotificationsRead,
}: AppProps) {

// Внутри компонента AdminPage:
const { section: urlSection } = useParams<{ section?: AdminSection }>();
const navigate = useNavigate();
const [section, setSection] = useState<AdminSection>(urlSection as AdminSection || "dashboard");

// Синхронизация URL с состоянием
useEffect(() => {
  if (urlSection && urlSection !== section) {
    setSection(urlSection as AdminSection);
  }
}, [urlSection]);
// Обновляем URL при изменении section
useEffect(() => {
  if (section && section !== urlSection) {
    navigate(`/admin/${section}`, { replace: true });
  }
}, [section]);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectComment, setRejectComment] = useState("");
  const [rejectKind, setRejectKind] = useState<"listing" | "portfolio">("listing");
  const [viewingPortfolio, setViewingPortfolio] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReport, setSelectedReport] = useState<AppReport | null>(null);
  const [adminResponse, setAdminResponse] = useState("");
  const [selectedSupportChat, setSelectedSupportChat] = useState<any>(null);
  const [adminReply, setAdminReply] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewingChat, setViewingChat] = useState<AppChat | null>(null);
  const [page, setPage] = useState(1);
  const [viewingListing, setViewingListing] = useState<AppListing | null>(null);
  
 const handleSectionChange = (newSection: AdminSection) => {
  setSection(newSection);
  setPage(1);
  
  // Если переходим в раздел "Жалобы" - отмечаем уведомления о жалобах как прочитанные
  if (newSection === "complaints" && onMarkNotificationsRead) {
    onMarkNotificationsRead();
  }
};

  const pending = listings.filter(l => l.status === "pending");
  const approved = listings.filter(l => l.status === "approved");
  const rejected = listings.filter(l => l.status === "rejected");
  const pendingPortfolio = (portfolioItems || []).filter((p: any) => p.status === "pending");
  const approvedPortfolio = (portfolioItems || []).filter((p: any) => p.status === "approved");
  const rejectedPortfolio = (portfolioItems || []).filter((p: any) => p.status === "rejected");
  const pendingReports = reports.filter(r => r.status === "pending");
  const moderationQueue = [
    ...pending.map((l) => ({ kind: "listing" as const, data: l })),
    ...pendingPortfolio.map((p: any) => ({ kind: "portfolio" as const, data: p })),
  ].sort((a, b) => +new Date(b.data.createdAt || 0) - +new Date(a.data.createdAt || 0));
  const allModerationItems = [
    ...listings.map((l) => ({ kind: "listing" as const, data: l })),
    ...(portfolioItems || []).map((p: any) => ({ kind: "portfolio" as const, data: p })),
  ].sort((a, b) => +new Date(b.data.createdAt || 0) - +new Date(a.data.createdAt || 0));
 const supportChats = (allChats || []).filter(c => c.participantId === "support");
 const moderationChats = (allChats && allChats.length ? allChats : chats || []).filter(c => c.participantId !== "support");

  const allBlockedUsers = users.flatMap(user => 
    (user.blockedUsers ?? []).map(block => ({
      ...block,
      blockerName: `${user.firstName} ${user.lastName}`.trim(),
      blockerId: user.id,
    }))
  ).sort((a, b) => new Date(b.blockedAt).getTime() - new Date(a.blockedAt).getTime());

  const getPaginatedData = (data: any[], itemsPerPage: number) => {
    const start = (page - 1) * itemsPerPage;
    return data.slice(start, start + itemsPerPage);
  };

  const totalPages = (totalItems: number, itemsPerPage: number) => Math.ceil(totalItems / itemsPerPage);

  const renderPagination = (totalItems: number, itemsPerPage: number) => {
    const pages = totalPages(totalItems, itemsPerPage);
    if (pages <= 1) return null;
    return (
      <div className="flex justify-center items-center gap-2 mt-6">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="p-2 rounded-xl border border-border disabled:opacity-40"
          style={{ color: "#0F172A", backgroundColor: "#FFFFFF" }}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex gap-1">
          {Array.from({ length: Math.min(5, pages) }, (_, i) => {
            let pageNum: number;
            if (pages <= 5) pageNum = i + 1;
            else if (page <= 3) pageNum = i + 1;
            else if (page >= pages - 2) pageNum = pages - 4 + i;
            else pageNum = page - 2 + i;
            if (pageNum < 1 || pageNum > pages) return null;
            return (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className="w-8 h-8 rounded-lg text-sm font-medium transition-all"
                style={{
                  backgroundColor: page === pageNum ? "#3D63F5" : "#FFFFFF",
                  color: page === pageNum ? "#FFFFFF" : "#0F172A",
                  border: page === pageNum ? "none" : "1px solid #E2E8F0",
                  backgroundImage: (page === pageNum) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                }}
              >
                {pageNum}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setPage(p => Math.min(pages, p + 1))}
          disabled={page === pages}
          className="p-2 rounded-xl border border-border disabled:opacity-40"
          style={{ color: "#0F172A", backgroundColor: "#FFFFFF" }}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    );
  };

  const handleReject = () => {
    if (!rejectId) return;
    if (rejectKind === "portfolio") {
      onRejectPortfolio?.(rejectId, rejectComment);
    } else {
      onRejectListing(rejectId, rejectComment);
    }
    setRejectId(null);
    setRejectComment("");
    setRejectKind("listing");
  };

  const handleSendSupportReply = () => {
    if (!selectedSupportChat || !adminReply.trim()) return;
    if (onSupportReply) {
      onSupportReply(selectedSupportChat.id, adminReply.trim());
    }
    setSelectedSupportChat(null);
    setAdminReply("");
  };

  const statusBadge = (s: string) => {
    const cfg =
      s === "approved" ? { bg: "rgba(76,175,80,0.12)", color: "#2e7d32", label: "Одобрено" }
      : s === "rejected" ? { bg: "rgba(192,57,43,0.1)", color: "#c0392b", label: "Отклонено" }
      : { bg: "rgba(108,140,255,0.1)", color: "#164884", label: "На проверке" };
    return (
      <span className="px-2.5 py-1 rounded-lg"
        style={{ fontSize: "0.7rem", backgroundColor: cfg.bg, color: cfg.color, fontWeight: 600 }}>
        {cfg.label}
      </span>
    );
  };

  const current = menuItems.find(m => m.key === section);

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: "#F7F8FC" }}>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col shrink-0" style={{ width: 240, backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
        <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: "#E2E8F0" }}>
          <img src={logo} alt="Логотип" className="w-8 h-8 object-contain" />
          <div>
            <div style={{ fontFamily: "'Manrope', sans-serif", color: "#164884", fontSize: "0.95rem", fontWeight: 700, lineHeight: 1 }}>{BRAND}</div>
            <div style={{ color: "#64748B", fontSize: "0.55rem", letterSpacing: "0.08em" }}>АДМИН-ПАНЕЛЬ</div>
          </div>
        </div>
        <nav className="flex-1 py-3 overflow-y-auto">
          {menuItems.map(({ key, label, Icon }) => {
            const active = section === key;
            const badge = key === "moderation" ? (pending.length + pendingPortfolio.length) : key === "complaints" ? pendingReports.length : 0;
            return (
              <button key={key} onClick={() => handleSectionChange(key)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all relative"
                style={{
                  backgroundColor: active ? "rgba(108,140,255,0.25)" : "transparent",
                  color: active ? "#FFFFFF" : "#64748B",
                  fontSize: "0.83rem",
                  borderLeft: active ? "3px solid #164884" : "3px solid transparent",
                }}>
                <span style={{ color: active ? "#164884" : "#64748B" }}>
                  <Icon width={16} height={16} />
                </span>
                <span className="flex-1">{label}</span>
                {badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md"
                    style={{ fontSize: "0.6rem", backgroundColor: "#3D63F5", color: "#FFFFFF", fontWeight: 700 }}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <button onClick={() => onNavigate("home")}
          className="flex items-center gap-2 px-5 py-4 border-t"
          style={{ borderColor: "#E2E8F0", color: "#64748B", fontSize: "0.78rem" }}>
          <ArrowLeft size={14} /> На главную
        </button>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between px-6 py-4 border-b" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
          <div className="lg:hidden">
            <button onClick={() => setMobileMenuOpen(true)} className="p-2 rounded-lg" style={{ color: "#0F172A" }}>
              <Menu size={20} />
            </button>
          </div>
          <div>
            <h1 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.15rem" }}>
              {current?.label ?? "Панель управления"}
            </h1>
            <div className="flex items-center gap-1.5" style={{ fontSize: "0.73rem", color: "#475569", marginTop: 2 }}>
              <span>Администрирование</span>
              <ChevronRight size={11} />
              <span>{current?.label}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#6B7283" }} />
              <input type="text" placeholder="Поиск..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="pl-8 pr-4 py-2 rounded-xl outline-none border"
                style={{ fontSize: "0.82rem", color: "#0F172A", backgroundColor: "rgba(22,72,132,0.04)", borderColor: "#D8DEE9", width: 200 }} />
            </div>
            <div className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#3D63F5", fontSize: "0.65rem", color: "#FFFFFF", fontWeight: 700 }}>АД</div>
          </div>
        </header>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 p-4 overflow-y-auto" style={{ backgroundColor: "#FFFFFF" }}>
            <div className="flex justify-end">
              <button onClick={() => setMobileMenuOpen(false)} className="p-2" style={{ color: "#0F172A" }}><X size={24} /></button>
            </div>
            <nav className="flex flex-col gap-2 mt-4">
              {menuItems.map(({ key, label, Icon }) => (
                <button key={key} onClick={() => { handleSectionChange(key); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 text-left text-lg rounded-xl"
                  style={{
                    color: section === key ? "#FFFFFF" : "#0F172A",
                    backgroundColor: section === key ? "#3D63F5" : "rgba(22,72,132,0.05)",
                    backgroundImage: (section === key) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                  }}>
                  <Icon width={20} height={20} /> {label}
                </button>
              ))}
              <button onClick={() => { onNavigate("home"); setMobileMenuOpen(false); }}
                className="flex items-center gap-3 px-4 py-3 text-left text-lg rounded-xl"
                style={{ color: "#164884", backgroundColor: "rgba(22,72,132,0.05)" }}>
                <ArrowLeft size={20} /> На главную
              </button>
            </nav>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          {/* Dashboard */}
          {section === "dashboard" && (
            <div className="space-y-6">
              <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
                {[
                  { label: "Пользователей", value: users.length, Icon: Users, color: "#0F172A" },
                  { label: "Объявлений", value: listings.length, Icon: FileText, color: "#3D63F5" },
                  { label: "На модерации", value: pending.length, Icon: Clock, color: "#164884" },
                  { label: "Опубликовано", value: approved.length, Icon: CheckCircle, color: "#2e7d32" },
                  { label: "Отклонено", value: rejected.length, Icon: XCircle, color: "#c0392b" },
                  { label: "Чатов", value: chats.length, Icon: MessageSquare, color: "#5c7a9f" },
                ].map(({ label, value, Icon, color }) => (
                  <div key={label} className="rounded-2xl p-4 border" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
                        <Icon size={15} color={color} />
                      </div>
                      <span style={{ fontSize: "0.73rem", color: "#475569" }}>{label}</span>
                    </div>
                    <p style={{ fontSize: "1.8rem", fontWeight: 700, color, lineHeight: 1 }}>{value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                <div className="flex items-center gap-2 px-5 py-4 border-b" style={{ borderColor: "rgba(22,72,132,0.06)" }}>
                  <Activity size={15} color="#164884" />
                  <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0F172A" }}>Последние действия</span>
                </div>
                {listings.length === 0 && users.length <= 1 ? (
                  <div className="py-12 text-center" style={{ color: "#6B7283", fontSize: "0.83rem" }}>Нет данных</div>
                ) : (
                  <div className="divide-y" style={{ borderColor: "rgba(22,72,132,0.04)" }}>
                    {[...listings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6).map(l => (
                      <div key={l.id} className="flex items-center gap-4 px-5 py-3">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: l.status === "approved" ? "rgba(76,175,80,0.1)" : l.status === "rejected" ? "rgba(192,57,43,0.08)" : "rgba(108,140,255,0.08)" }}>
                          {l.status === "approved" ? <CheckCircle width={13} height={13} color="#2e7d32" />
                            : l.status === "rejected" ? <XCircle size={13} color="#c0392b" />
                            : <Clock size={13} color="#164884" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate" style={{ fontSize: "0.82rem", color: "#0F172A", fontWeight: 500 }} data-no-i18n>{l.title}</p>
                          <p style={{ fontSize: "0.71rem", color: "#475569" }}>{l.userName} · {l.category}</p>
                        </div>
                        {statusBadge(l.status)}
                        <span style={{ fontSize: "0.7rem", color: "#6B7283", flexShrink: 0 }}>
                          {new Date(l.createdAt).toLocaleDateString("ru-RU")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
                {[
                  { label: "Открыть модерацию", key: "moderation" as AdminSection, Icon: ShieldCheck, badge: pending.length },
                  { label: "Все пользователи", key: "users" as AdminSection, Icon: Users, badge: 0 },
                  { label: "Жалобы", key: "complaints" as AdminSection, Icon: Flag, badge: pendingReports.length },
                  { label: "Поддержка", key: "support" as AdminSection, Icon: HeadphonesIcon, badge: 0 },
                ].map(({ label, key, Icon, badge }) => (
                  <button key={key} onClick={() => handleSectionChange(key)}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl border text-left transition-all hover:shadow-md"
                    style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                    <Icon size={16} color="#164884" />
                    <span style={{ fontSize: "0.8rem", color: "#0F172A", flex: 1 }}>{label}</span>
                    {badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md"
                        style={{ fontSize: "0.62rem", backgroundColor: "#3D63F5", color: "#FFFFFF", fontWeight: 700 }}>{badge}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Moderation */}
          {section === "moderation" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="px-3 py-1.5 rounded-xl" style={{ backgroundColor: "rgba(108,140,255,0.1)", fontSize: "0.78rem", color: "#164884", fontWeight: 600 }}>
                  {pending.length + pendingPortfolio.length} ожидают проверки
                </div>
                <div className="px-3 py-1.5 rounded-xl" style={{ backgroundColor: "rgba(76,175,80,0.08)", fontSize: "0.78rem", color: "#2e7d32", fontWeight: 600 }}>
                  {approved.length + approvedPortfolio.length} одобрено
                </div>
                <div className="px-3 py-1.5 rounded-xl" style={{ backgroundColor: "rgba(192,57,43,0.08)", fontSize: "0.78rem", color: "#c0392b", fontWeight: 600 }}>
                  {rejected.length + rejectedPortfolio.length} отклонено
                </div>
              </div>
              {allModerationItems.length === 0 && <EmptyState icon={ShieldCheck} title="Нет материалов для модерации" desc="Все заказы, услуги и портфолио обработаны." />}
              {getPaginatedData(allModerationItems, ITEMS_PER_PAGE.moderation).map((entry: any) => {
                const isPortfolio = entry.kind === "portfolio";
                const item = entry.data;
                const cover = isPortfolio
                  ? (Array.isArray(item.files) && item.files[0]?.data?.startsWith?.("data:image")
                      ? item.files[0].data
                      : item.file?.data?.startsWith?.("data:image")
                        ? item.file.data
                        : null)
                  : item.photos?.[0];
                const author = users.find((u: any) => u.id === item.userId);
                const authorName = item.userName || (author ? `${author.firstName || ""} ${author.lastName || ""}`.trim() : "—");
                return (
                  <div key={`${entry.kind}-${item.id}`} className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                    <div className="flex gap-4 p-4">
                      <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 flex items-center justify-center" style={{ backgroundColor: "#EEF2F8" }}>
                        {cover ? <img src={cover} alt="" className="w-full h-full object-cover" /> : <FileText size={22} color="#6B7283" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="truncate" style={{ fontSize: "0.92rem", fontWeight: 600, color: "#0F172A" }} data-no-i18n>{item.title}</h4>
                          {statusBadge(item.status || "pending")}
                        </div>
                        <p className="line-clamp-1 mb-1.5" style={{ fontSize: "0.76rem", color: "#475569" }}>{isPortfolio ? (item.text || "—") : item.description}</p>
                        <div className="flex flex-wrap items-center gap-2" style={{ fontSize: "0.7rem", color: "#475569" }}>
                          <span className="px-2 py-0.5 rounded-lg" style={{ backgroundColor: isPortfolio ? "rgba(61,99,245,0.12)" : "rgba(22,72,132,0.04)", color: isPortfolio ? "#3D63F5" : undefined, fontWeight: isPortfolio ? 600 : undefined }}>
                            {isPortfolio ? "Портфолио" : (item.kind === "order" ? "Заказ" : item.kind === "service" ? "Услуга" : item.category || "Объявление")}
                          </span>
                          {!isPortfolio && item.category && (
                            <span className="px-2 py-0.5 rounded-lg" style={{ backgroundColor: "rgba(22,72,132,0.04)" }}>{item.category}</span>
                          )}
                          <span data-no-i18n>{authorName}</span>
                          <span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString("ru-RU") : ""}</span>
                        </div>
                        {item.status === "rejected" && item.rejectionComment && (
                          <p style={{ fontSize: "0.72rem", color: "#c0392b", marginTop: 6 }}>
                            Причина отклонения: <span data-no-i18n>{item.rejectionComment}</span>
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <button
                          onClick={() => isPortfolio ? setViewingPortfolio(item) : setViewingListing(item)}
                          style={{ padding: "6px 10px", fontSize: "0.72rem", cursor: "pointer", border: "none", borderRadius: 10, backgroundColor: "rgba(22,72,132,0.04)", color: "#0F172A", display: "flex", alignItems: "center", gap: 4 }}
                        >
                          <Eye size={12} /> Просмотр
                        </button>
                        {item.status === "pending" && (
                          <>
                            <button
                              onClick={() => isPortfolio ? onApprovePortfolio?.(item.id) : onApproveListing(item.id)}
                              style={{ padding: "6px 10px", fontSize: "0.72rem", cursor: "pointer", border: "none", borderRadius: 10, backgroundColor: "rgba(76,175,80,0.12)", color: "#2e7d32", display: "flex", alignItems: "center", gap: 4 }}
                            >
                              <CheckCircle size={12} /> Одобрить
                            </button>
                            <button
                              onClick={() => { setRejectId(item.id); setRejectKind(isPortfolio ? "portfolio" : "listing"); setRejectComment(""); }}
                              style={{ padding: "6px 10px", fontSize: "0.72rem", cursor: "pointer", border: "none", borderRadius: 10, backgroundColor: "rgba(192,57,43,0.1)", color: "#c0392b", display: "flex", alignItems: "center", gap: 4 }}
                            >
                              <XCircle size={12} /> Отклонить
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {renderPagination(allModerationItems.length, ITEMS_PER_PAGE.moderation)}
            </div>
          )}

          {/* Users */}
          {section === "users" && (
            <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
              {users.length === 0 ? (
                <EmptyState icon={Users} title="Нет пользователей" desc="Пользователи ещё не зарегистрировались." />
              ) : (
                <>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(22,72,132,0.06)", backgroundColor: "#F8FAFC" }}>
                        {["Пользователь", "Email", "Город", "Роль", "Дата регистрации"].map(h => (
                          <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: "0.72rem", color: "#475569", fontWeight: 600, letterSpacing: "0.04em" }}>{h}</th>
                        ))}
                       </tr>
                    </thead>
                    <tbody>
                     {getPaginatedData(users, ITEMS_PER_PAGE.users).map((u, i) => (
  <tr
    key={u.id}
    onClick={() => onNavigate("public-profile", { userId: u.id })}
    className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
    style={{ borderBottom: i < users.length - 1 ? "1px solid rgba(22,72,132,0.04)" : "none" }}
  >
    <td style={{ padding: "12px 16px" }}>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: u.isAdmin ? "#3D63F5" : "#FFFFFF", fontSize: "0.65rem", color: "#FFFFFF", fontWeight: 700 }}>
          {`${u.firstName?.[0] ?? ""}${u.lastName?.[0] ?? ""}`.toUpperCase() || "?"}
        </div>
        <span style={{ fontSize: "0.84rem", fontWeight: 500, color: "#0F172A" }}>
          {u.firstName || u.lastName ? `${u.firstName} ${u.lastName}`.trim() : "Без имени"}
        </span>
      </div>
    </td>
    <td style={{ padding: "12px 16px", fontSize: "0.79rem", color: "#475569" }}>{u.email}</td>
    <td style={{ padding: "12px 16px", fontSize: "0.79rem", color: "#475569" }}>{u.city || "–"}</td>
    <td style={{ padding: "12px 16px" }}>
      {u.isAdmin
        ? <span className="px-2.5 py-1 rounded-lg" style={{ fontSize: "0.68rem", backgroundColor: "rgba(108,140,255,0.12)", color: "#164884", fontWeight: 700 }}>Администратор</span>
        : <span className="px-2.5 py-1 rounded-lg" style={{ fontSize: "0.68rem", backgroundColor: "rgba(22,72,132,0.04)", color: "#475569" }}>Пользователь</span>}
    </td>
    <td style={{ padding: "12px 16px", fontSize: "0.76rem", color: "#475569" }}>{new Date(u.createdAt).toLocaleDateString("ru-RU")}</td>
  </tr>
))}

                    </tbody>
                  </table>
                  {renderPagination(users.length, ITEMS_PER_PAGE.users)}
                </>
              )}
            </div>
          )}

          {/* Listings */}
          {section === "listings" && (
            <div className="space-y-3">
              {listings.length === 0 ? (
                <EmptyState icon={FileText} title="Нет объявлений" desc="Пользователи ещё не разместили объявлений." />
              ) : (
                <>
                  {getPaginatedData(listings, ITEMS_PER_PAGE.listings).map(listing => (
                    <div key={listing.id} className="flex items-center gap-4 p-4 rounded-2xl border"
                      style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: "#EEF2F8" }}>
                        {listing.photos[0]
                          ? <img src={listing.photos[0]} alt="" className="w-full h-full object-cover" />
                          : <FileText size={18} color="#6B7283" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate" style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0F172A" }} data-no-i18n>{listing.title}</p>
                        <div className="flex flex-wrap gap-2 mt-1" style={{ fontSize: "0.72rem", color: "#475569" }}>
                          <span>{listing.category}</span>
                          <span>·</span>
                          <span>{listing.city}</span>
                          <span>·</span>
                          <span data-no-i18n>{listing.userName}</span>
                        </div>
                      </div>
                      {statusBadge(listing.status)}
                      <span style={{ fontSize: "0.72rem", color: "#6B7283", flexShrink: 0 }}>
                        {new Date(listing.createdAt).toLocaleDateString("ru-RU")}
                      </span>
                    </div>
                  ))}
                  {renderPagination(listings.length, ITEMS_PER_PAGE.listings)}
                </>
              )}
            </div>
          )}

          {/* Complaints */}
          {section === "complaints" && (
            <div className="space-y-4">
              <div className="flex gap-3 mb-4">
                <div className="px-3 py-1.5 rounded-xl" style={{ backgroundColor: "rgba(108,140,255,0.1)", fontSize: "0.78rem", color: "#164884", fontWeight: 600 }}>
                  Всего жалоб: {reports.length}
                </div>
                <div className="px-3 py-1.5 rounded-xl" style={{ backgroundColor: "rgba(243,156,18,0.1)", fontSize: "0.78rem", color: "#f39c12", fontWeight: 600 }}>
                  На рассмотрении: {reports.filter(r => r.status === "pending").length}
                </div>
              </div>
              {reports.length === 0 ? (
                <EmptyState icon={Flag} title="Нет жалоб" desc="Все жалобы обработаны." />
              ) : (
                <>
                  {getPaginatedData(reports, ITEMS_PER_PAGE.complaints).map(report => {
                    const typeMap: Record<AppReport["reportType"], string> = {
                      listing: "Объявление",
                      user: "Пользователь",
                      chat: "Чат",
                      message: "Сообщение",
                    };
                    const typeLabel = typeMap[report.reportType as AppReport["reportType"]];
                    return (
                      <div key={report.id} className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                        <div className="p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Flag size={15} color="#164884" />
                                <span style={{ fontSize: "0.75rem", color: "#475569" }}>{typeLabel}</span>
                                <span className="px-2 py-0.5 rounded-lg" style={{
                                  fontSize: "0.68rem",
                                  backgroundColor: report.status === "pending" ? "rgba(243,156,18,0.1)" : "rgba(76,175,80,0.1)",
                                  color: report.status === "pending" ? "#f39c12" : "#2e7d32",
                                }}>
                                  {report.status === "pending" ? "На рассмотрении" : "Закрыта"}
                                </span>
                              </div>
                              <h4 style={{ fontSize: "0.92rem", fontWeight: 600, color: "#0F172A", marginBottom: 4 }} data-no-i18n>
                                {report.targetTitle}
                              </h4>
                              <p style={{ fontSize: "0.82rem", color: "#0F172A", marginBottom: 4 }}>
                                <strong>От:</strong> {report.reporterName}
                              </p>
                              <p style={{ fontSize: "0.82rem", color: "#0F172A", marginBottom: 8 }}>
                                <strong>Причина:</strong> {report.reason}
                              </p>
                              {report.comment && (
                                <p className="italic" style={{ fontSize: "0.82rem", color: "#475569", marginBottom: 12 }}>
                                  "{report.comment}"
                                </p>
                              )}
                            </div>
                           <button
  onClick={() => setSelectedReport(report)}
  className="px-3 py-1.5 rounded-lg"
  style={{ backgroundColor: "rgba(108,140,255,0.08)", color: "#164884", fontSize: "0.78rem" }}
>
  Подробнее
</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {renderPagination(reports.length, ITEMS_PER_PAGE.complaints)}
                </>
              )}
            </div>
          )}

            {/* Support */}
          {section === "support" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0F172A" }}>Чаты поддержки</h3>
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#6B7283" }} />
                  <input
                    type="text"
                    placeholder="Поиск по имени или email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-lg text-sm border border-border outline-none"
                    style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#0F172A", width: 220 }}
                  />
                </div>
              </div>
              
              {supportChats.length === 0 ? (
                <EmptyState icon={HeadphonesIcon} title="Нет обращений" desc="Пользователи ещё не обращались в поддержку." />
              ) : (
                (() => {
                  let filteredChats = supportChats;
                  if (searchQuery.trim()) {
                    const search = searchQuery.toLowerCase();
                    filteredChats = supportChats.filter(chat => {
                      const userId = chat.participants?.find((id: string) => id !== "support");
                      const user = users.find((u: any) => u.id === userId);
                      const userName = user ? `${user.firstName} ${user.lastName}`.toLowerCase() : "";
                      const userEmail = user?.email?.toLowerCase() || "";
                      return userName.includes(search) || userEmail.includes(search);
                    });
                  }
                  const sortedChats = [...filteredChats].sort((a, b) => 
                    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
                  );
                  
                  return getPaginatedData(sortedChats, ITEMS_PER_PAGE.chats).map(chat => {
                    const userId = chat.participants?.find((id: string) => id !== "support");
                    const user = users.find((u: any) => u.id === userId);
                    const userName = user ? `${user.firstName} ${user.lastName}`.trim() : chat.participantName;
                    const userEmail = user?.email || "Email не указан";
                    const unreadCount = chat.messages.filter((msg: AppMessage) => msg.senderId !== "support" && !(msg as any).read).length;
                    
                    return (
                      <div key={chat.id} className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                        <div className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <p style={{ fontWeight: 600, color: "#0F172A", fontSize: "0.9rem" }} data-no-i18n>{userName}</p>
                                {unreadCount > 0 && (
                                  <span className="px-1.5 py-0.5 rounded-full text-xs" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" }}>
                                    {unreadCount}
                                  </span>
                                )}
                              </div>
                              <p style={{ fontSize: "0.7rem", color: "#475569" }}>
                                {userEmail}
                              </p>
                              <p style={{ fontSize: "0.7rem", color: "#6B7283", marginTop: 4 }}>
                                Объявление: {chat.listingTitle}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span style={{ fontSize: "0.65rem", color: "#6B7283" }}>
                                {new Date(chat.updatedAt).toLocaleString("ru-RU", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })}
                              </span>
                              <button
                                onClick={async () => {
                                  if (window.confirm(`Удалить чат с пользователем ${userName}?`)) {
                                    try {
                                      const { deleteDoc, doc } = await import("firebase/firestore");
                                      const { db } = await import("../../services/firebase");
                                      await deleteDoc(doc(db, "chats", chat.id));
                                      alert("Чат удалён");
                                    } catch (e: any) {
                                      alert(e?.message || "Не удалось удалить чат");
                                    }
                                  }
                                }}
                                className="p-1 rounded-lg hover:bg-red-100 transition-colors"
                                style={{ color: "#c0392b" }}
                                title="Удалить чат"
                              >
                                Удалить чат
                              </button>
                            </div>
                          </div>
                          
                          {/* Последние сообщения */}
                          <div className="mb-3 p-3 rounded-xl max-h-64 overflow-y-auto" style={{ backgroundColor: "rgba(108,140,255,0.05)" }}>
                            {chat.messages.length === 0 ? (
                              <p className="text-center text-xs" style={{ color: "#6B7283" }}>Нет сообщений</p>
                            ) : (
                              chat.messages.slice(-6).map((msg: AppMessage) => (
                                <div key={msg.id} className={`mb-2 ${msg.senderId === "support" ? "text-left" : "text-right"}`}>
                                  <div className="inline-block px-3 py-2 rounded-lg text-xs" style={{
                                    backgroundColor: msg.senderId === "support" ? "#E2E8F0" : "#3D63F5",
                                    color: msg.senderId === "support" ? "#0F172A" : "#FFFFFF",
                                    maxWidth: "92%"
                                  }}>
                                    <p className="text-xs" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.5 }}>
                                      {msg.text || (msg.imageUrl ? "📷 Фото" : "")}
                                    </p>
                                  </div>
                                  <p className="text-[0.55rem] text-gray-400 mt-0.5">{msg.time}</p>
                                </div>
                              ))
                            )}
                          </div>
                          
                          {/* Форма ответа */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Ответ пользователю..."
                              className="flex-1 px-3 py-2 rounded-lg border border-border text-sm outline-none"
                              style={{ backgroundColor: "#F8FAFC" }}
                              id={`support-input-${chat.id}`}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && (e.target as HTMLInputElement).value.trim()) {
                                  onSupportReply?.(chat.id, (e.target as HTMLInputElement).value);
                                  (e.target as HTMLInputElement).value = "";
                                }
                              }}
                            />
                            <button
                              onClick={(e) => {
                                const input = document.getElementById(`support-input-${chat.id}`) as HTMLInputElement;
                                if (input && input.value.trim()) {
                                  onSupportReply?.(chat.id, input.value);
                                  input.value = "";
                                }
                              }}
                              className="px-4 py-2 rounded-lg flex items-center gap-1"
                              style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.75rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
                            >
                              <Send size={12} /> Ответить
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()
              )}
              {supportChats.length > 0 && renderPagination(supportChats.filter(chat => {
                if (!searchQuery) return true;
                const search = searchQuery.toLowerCase();
                const userId = chat.participants?.find((id: string) => id !== "support");
                const user = users.find((u: any) => u.id === userId);
                const userName = user ? `${user.firstName} ${user.lastName}`.toLowerCase() : "";
                const userEmail = user?.email?.toLowerCase() || "";
                return userName.includes(search) || userEmail.includes(search);
              }).length, ITEMS_PER_PAGE.chats)}
            </div>
          )}

          {/* Chats */}
          {section === "chats" && (
            <div className="space-y-3">
              {moderationChats.length === 0 ? (
                <EmptyState icon={MessageSquare} title="Нет активных чатов" desc="Пользователи ещё не начали переписку." />
              ) : (
                <>
                  {getPaginatedData(moderationChats, ITEMS_PER_PAGE.chats).map(chat => {
                    const names = (chat.participants || []).map((pid: string) => {
                      const u = users.find((x: any) => x.id === pid);
                      return u
                        ? `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email
                        : (chat.participantNames?.[pid] || (pid === chat.participantId ? chat.participantName : "Пользователь"));
                    }).filter(Boolean);
                    const title = names.length ? names.join(" ↔ ") : (chat.participantName || "Диалог");
                    const initials = title.split(" ").map((w: string) => w[0]).filter(Boolean).join("").slice(0, 2).toUpperCase() || "Ч";
                    return (
                      <div key={chat.id} className="flex items-center gap-4 p-4 rounded-2xl border"
                        style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                        <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: "#3D63F5", fontSize: "0.65rem", color: "#FFFFFF", fontWeight: 700 }}>
                          {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0F172A" }} data-no-i18n>{title}</p>
                          <p className="truncate" style={{ fontSize: "0.73rem", color: "#475569" }}>По объявлению: {chat.listingTitle || "—"}</p>
                        </div>
                        <span style={{ fontSize: "0.72rem", color: "#475569" }}>{(chat.messages || []).length} сообщ.</span>
                        {chat.blocked && (
                          <span className="px-2.5 py-1 rounded-lg"
                            style={{ fontSize: "0.68rem", backgroundColor: "rgba(192,57,43,0.1)", color: "#c0392b", fontWeight: 600 }}>
                            Заблокирован
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {renderPagination(moderationChats.length, ITEMS_PER_PAGE.chats)}
                </>
              )}
            </div>
          )}

          {/* Notifications */}
          {section === "notifications" && (
            <div className="space-y-2">
              {notifications.length === 0 ? (
                <EmptyState icon={Bell} title="Нет уведомлений" desc="Системных уведомлений не поступало." />
              ) : (
                <>
                  {getPaginatedData(notifications, ITEMS_PER_PAGE.notifications).map(n => (
                    <div key={n.id} className="flex items-start gap-3 p-4 rounded-2xl border"
                      style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ backgroundColor: "rgba(108,140,255,0.08)" }}>
                        <Bell size={13} color="#164884" />
                      </div>
                      <div className="flex-1">
                        <p style={{ fontSize: "0.83rem", color: "#0F172A" }}>{n.text}</p>
                        <p style={{ fontSize: "0.7rem", color: "#6B7283", marginTop: 3 }}>
                          {new Date(n.createdAt).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                      {!n.read && (
                        <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: "#3D63F5" }} />
                      )}
                    </div>
                  ))}
                  {renderPagination(notifications.length, ITEMS_PER_PAGE.notifications)}
                </>
              )}
            </div>
          )}

          {/* Blocked users */}
          {section === "blocked" && (
            <div className="space-y-4">
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0F172A", marginBottom: 12 }}>
                Заблокированные пользователи (всего: {allBlockedUsers.length})
              </h3>
              {allBlockedUsers.length === 0 ? (
                <EmptyState icon={Ban} title="Нет блокировок" desc="Пользователи ещё никого не заблокировали." />
              ) : (
                <>
                  {getPaginatedData(allBlockedUsers, ITEMS_PER_PAGE.blocked).map((block, idx) => (
                    <div key={idx} className="rounded-2xl border p-4" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p style={{ fontWeight: 600, color: "#0F172A" }}>
                            {block.blockerName} заблокировал(а) {block.userName}
                          </p>
                          <p style={{ fontSize: "0.75rem", color: "#475569" }}>
                            {new Date(block.blockedAt).toLocaleString("ru-RU")}
                          </p>
                        </div>
                        <span className="px-2 py-1 rounded-lg" style={{ fontSize: "0.7rem", backgroundColor: "rgba(192,57,43,0.1)", color: "#c0392b" }}>
                          {block.reason}
                        </span>
                      </div>
                    
                    </div>
                  ))}
                  {renderPagination(allBlockedUsers.length, ITEMS_PER_PAGE.blocked)}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Модальные окна */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }} onClick={() => setSelectedReport(null)}>
          <div className="max-w-2xl w-full rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A" }}>Жалоба #{selectedReport.id.slice(-6)}</h3>
              <button onClick={() => setSelectedReport(null)}><X size={20} color="#475569" /></button>
            </div>
            <div className="space-y-4">
              <div><p style={{ fontSize: "0.75rem", color: "#475569" }}>Тип</p><p>{selectedReport.reportType === "listing" ? "Объявление" : selectedReport.reportType === "user" ? "Пользователь" : "Чат"}</p></div>
              <div><p style={{ fontSize: "0.75rem", color: "#475569" }}>Объект</p><p data-no-i18n>{selectedReport.targetTitle}</p></div>
              <div><p style={{ fontSize: "0.75rem", color: "#475569" }}>Отправитель</p><p>{selectedReport.reporterName}</p></div>
              <div><p style={{ fontSize: "0.75rem", color: "#475569" }}>Причина</p><p>{selectedReport.reason}</p></div>
              {selectedReport.comment && <div><p style={{ fontSize: "0.75rem", color: "#475569" }}>Комментарий</p><p className="italic">"{selectedReport.comment}"</p></div>}
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0F172A", marginBottom: 4, display: "block" }}>Ответ администратора</label>
                <textarea value={adminResponse} onChange={e => setAdminResponse(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-xl border border-border resize-none" style={{ backgroundColor: "#F8FAFC", fontSize: "0.85rem", color: "#0F172A" }} placeholder="Напишите ответ или решение..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => { onUpdateReportStatus(selectedReport.id, "approved", adminResponse); setSelectedReport(null); setAdminResponse(""); }} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#2e7d32", color: "#FFFFFF" }}>Принять жалобу</button>
                <button onClick={() => { onUpdateReportStatus(selectedReport.id, "rejected", adminResponse); setSelectedReport(null); setAdminResponse(""); }} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#c0392b", color: "#FFFFFF" }}>Отклонить</button>
                <button onClick={() => { if (selectedReport.reportType === "user") onBlockUser(selectedReport.targetId, selectedReport.reason); else if (selectedReport.reportType === "chat") onBlockChat(selectedReport.targetId, selectedReport.reason); onUpdateReportStatus(selectedReport.id, "closed", "Пользователь заблокирован"); setSelectedReport(null); }} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#DC2626", color: "#FFFFFF" }}>Заблокировать пользователя</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedSupportChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
          <div className="w-full max-w-lg rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "#0F172A" }}>Ответ пользователю</h3>
              <button onClick={() => setSelectedSupportChat(null)}><X size={18} color="#475569" /></button>
            </div>
            <div className="mb-4 max-h-72 overflow-y-auto space-y-2 pr-1">
              {selectedSupportChat.messages.map((msg: any) => (
                <div key={msg.id} className={`flex ${msg.senderId === "support" ? "justify-start" : "justify-end"}`}>
                  <div className="px-3 py-2 rounded-xl max-w-[92%]" style={{ backgroundColor: msg.senderId === "support" ? "#E2E8F0" : "#3D63F5", color: msg.senderId === "support" ? "#0F172A" : "#FFFFFF", fontSize: "0.82rem", whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.55 }} data-no-i18n>
                    {msg.text}
                    {msg.imageUrl && <img src={msg.imageUrl} alt="Фото" className="mt-2 rounded-lg max-h-40" />}
                  </div>
                </div>
              ))}
            </div>
            <textarea value={adminReply} onChange={e => setAdminReply(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-xl border border-border resize-none" style={{ backgroundColor: "#F8FAFC", fontSize: "0.85rem" }} placeholder="Введите ответ..." />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setSelectedSupportChat(null)} className="flex-1 py-2 rounded-xl border border-border">Отмена</button>
              <button onClick={handleSendSupportReply} className="flex-1 py-2 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>Отправить</button>
            </div>
          </div>
        </div>
      )}

      {viewingChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }} onClick={() => setViewingChat(null)}>
          <div className="max-w-2xl w-full rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "#0F172A" }}>Чат: {viewingChat.participantName}</h3>
              <button onClick={() => setViewingChat(null)}><X size={18} style={{ color: "#475569" }} /></button>
            </div>
            <div className="max-h-96 overflow-y-auto space-y-2 mb-3">
              {viewingChat.messages.length === 0 ? (
                <p className="text-center text-gray-500">Нет сообщений</p>
              ) : (
                viewingChat.messages.map((msg: any) => (
                  <div key={msg.id} className={`flex ${msg.senderId === "support" || msg.senderId === "admin" ? "justify-start" : "justify-end"}`}>
                    <div className="px-3 py-2 rounded-xl max-w-[80%]" style={{
                      backgroundColor: msg.senderId === "support" || msg.senderId === "admin" ? "#E2E8F0" : "#3D63F5",
                      color: msg.senderId === "support" || msg.senderId === "admin" ? "#0F172A" : "#FFFFFF",
                      fontSize: "0.85rem"
                    }}>
                      <p data-no-i18n>{msg.text}</p>
                      {msg.imageUrl && <img src={msg.imageUrl} alt="Фото" className="mt-1 rounded max-h-32" />}
                      <p className="text-xs mt-1 opacity-70">{msg.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button onClick={() => setViewingChat(null)} className="w-full py-2 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>Закрыть</button>
          </div>
        </div>
      )}

      {viewingPortfolio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }} onClick={() => setViewingPortfolio(null)}>
          <div className="w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto" style={{ backgroundColor: "#FFFFFF" }} onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="px-2.5 py-1 rounded-lg text-xs font-medium" style={{ backgroundColor: "#3D63F5", color: "#fff" }}>Портфолио</span>
                <h3 style={{ color: "#0F172A", fontWeight: 600, marginTop: 8, fontSize: "1.1rem" }} data-no-i18n>{viewingPortfolio.title}</h3>
              </div>
              <button type="button" onClick={() => setViewingPortfolio(null)}><X size={20} color="#475569" /></button>
            </div>
            {viewingPortfolio.text && (
              <p style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.6, marginBottom: 12, whiteSpace: "pre-wrap" }} data-no-i18n>{viewingPortfolio.text}</p>
            )}
            {viewingPortfolio.link && (
              <a href={viewingPortfolio.link} target="_blank" rel="noreferrer" style={{ color: "#3D63F5", fontSize: "0.85rem" }}>Открыть ссылку →</a>
            )}
            <div className="mt-4 space-y-2">
              {(Array.isArray(viewingPortfolio.files) ? viewingPortfolio.files : viewingPortfolio.file ? [viewingPortfolio.file] : []).map((fl: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-xl" style={{ backgroundColor: "rgba(22,72,132,0.04)" }}>
                  {typeof fl.data === "string" && fl.data.startsWith("data:image") ? (
                    <img src={fl.data} alt="" className="w-14 h-14 rounded-lg object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#EEF2F8" }}>📎</div>
                  )}
                  <span className="text-sm truncate" style={{ color: "#0F172A" }} data-no-i18n>{fl.name}</span>
                </div>
              ))}
            </div>
            {viewingPortfolio.status === "pending" && (
              <div className="flex gap-2 mt-5">
                <button type="button" onClick={() => { onApprovePortfolio?.(viewingPortfolio.id); setViewingPortfolio(null); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium" style={{ backgroundColor: "rgba(76,175,80,0.15)", color: "#2e7d32" }}>Одобрить</button>
                <button type="button" onClick={() => { setRejectId(viewingPortfolio.id); setRejectKind("portfolio"); setRejectComment(""); setViewingPortfolio(null); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium" style={{ backgroundColor: "rgba(192,57,43,0.1)", color: "#c0392b" }}>Отклонить</button>
              </div>
            )}
          </div>
        </div>
      )}

      {rejectId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <h3 style={{ color: "#0F172A", fontWeight: 600, marginBottom: 8 }}>Причина отклонения</h3>
            <p style={{ fontSize: "0.78rem", color: "#475569", marginBottom: 16 }}>Сообщение будет отправлено автору.</p>
            <textarea value={rejectComment} onChange={e => setRejectComment(e.target.value)} rows={4}
              placeholder="Укажите причину отклонения..."
              style={{ width: "100%", padding: "10px 13px", borderRadius: 10, border: "1.5px solid rgba(22,72,132,0.08)", backgroundColor: "#F8FAFC", color: "#0F172A", fontSize: "0.85rem", outline: "none", resize: "none", boxSizing: "border-box" as const }} />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setRejectId(null)} className="flex-1 py-2.5 rounded-xl border" style={{ color: "#0F172A", fontSize: "0.85rem", borderColor: "rgba(22,72,132,0.08)", backgroundColor: "transparent", cursor: "pointer" }}>Отмена</button>
              <button onClick={handleReject} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#c0392b", color: "#fff", fontSize: "0.85rem", border: "none", cursor: "pointer" }}>Отклонить</button>
            </div>
          </div>
        </div>
      )}

      {viewingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }} onClick={() => setViewingListing(null)}>
          <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: "1.2rem", fontWeight: 600, color: "#0F172A" }}>Просмотр объявления</h3>
              <button onClick={() => setViewingListing(null)}><X size={20} style={{ color: "#475569" }} /></button>
            </div>
            {viewingListing.photos && viewingListing.photos.length > 0 && (
              <div className="mb-4">
                <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "#0F172A", marginBottom: 8 }}>ФОТОГРАФИИ</p>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {viewingListing.photos.map((photo, idx) => (
                    <img key={idx} src={photo} alt={`Фото ${idx + 1}`} className="w-24 h-24 rounded-lg object-cover cursor-pointer" onClick={() => window.open(photo, '_blank')} />
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-3">
              <div><p style={{ fontSize: "0.7rem", color: "#475569" }}>ЗАГОЛОВОК</p><p style={{ fontSize: "0.9rem", fontWeight: 500, color: "#0F172A" }} data-no-i18n>{viewingListing.title}</p></div>
              <div><p style={{ fontSize: "0.7rem", color: "#475569" }}>КАТЕГОРИЯ</p><p style={{ fontSize: "0.9rem", color: "#0F172A" }}>{viewingListing.category}</p></div>
              <div><p style={{ fontSize: "0.7rem", color: "#475569" }}>ОПИСАНИЕ</p><p style={{ fontSize: "0.85rem", color: "#475569", lineHeight: 1.6, whiteSpace: "pre-wrap" }} data-no-i18n>{viewingListing.description}</p></div>
              <div><p style={{ fontSize: "0.7rem", color: "#475569" }}>ОБМЕНЯЮ НА</p><p style={{ fontSize: "0.9rem", color: "#0F172A" }}>{viewingListing.byAgreement ? "Рассмотрю любые предложения" : viewingListing.exchange}</p></div>
              <div className="grid grid-cols-2 gap-3">
                <div><p style={{ fontSize: "0.7rem", color: "#475569" }}>КОЛИЧЕСТВО</p><p style={{ fontSize: "0.9rem", color: "#0F172A" }}>{viewingListing.quantity} {viewingListing.unit}</p></div>
                <div><p style={{ fontSize: "0.7rem", color: "#475569" }}>МЕСТОПОЛОЖЕНИЕ</p><p style={{ fontSize: "0.9rem", color: "#0F172A" }}>{viewingListing.city}</p></div>
              </div>
              <div><p style={{ fontSize: "0.7rem", color: "#475569" }}>АВТОР</p><p style={{ fontSize: "0.9rem", color: "#0F172A" }} data-no-i18n>{viewingListing.userName}</p></div>
              <div><p style={{ fontSize: "0.7rem", color: "#475569" }}>ДАТА ПУБЛИКАЦИИ</p><p style={{ fontSize: "0.9rem", color: "#0F172A" }}>{new Date(viewingListing.createdAt).toLocaleString("ru-RU")}</p></div>
              {viewingListing.rejectionComment && (
                <div className="p-3 rounded-xl" style={{ backgroundColor: "rgba(192,57,43,0.08)" }}>
                  <p style={{ fontSize: "0.7rem", color: "#c0392b" }}>ПРИЧИНА ОТКЛОНЕНИЯ</p>
                  <p style={{ fontSize: "0.85rem", color: "#c0392b" }} data-no-i18n>{viewingListing.rejectionComment}</p>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6 pt-4 border-t border-border">
              <button onClick={() => setViewingListing(null)} className="flex-1 py-2.5 rounded-xl border border-border" style={{ color: "#0F172A" }}>Закрыть</button>
              {viewingListing.status === "pending" && (
                <>
                  <button onClick={() => { onApproveListing(viewingListing.id); setViewingListing(null); }} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#2e7d32", color: "#FFFFFF" }}>Одобрить</button>
                  <button onClick={() => { setRejectId(viewingListing.id); setViewingListing(null); }} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#c0392b", color: "#FFFFFF" }}>Отклонить</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, title, desc }: { icon: IconType; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: "rgba(108,140,255,0.07)" }}>
        <span style={{ color: "#6B7283" }}>
          <Icon width={28} height={28} />
        </span>
      </div>
      <h3 style={{ color: "#0F172A", marginBottom: 6, fontSize: "0.95rem", fontWeight: 600 }}>{title}</h3>
      <p style={{ fontSize: "0.82rem", color: "#475569" }}>{desc}</p>
    </div>
  );
}