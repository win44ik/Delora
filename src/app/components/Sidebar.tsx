import { useState } from "react";
import { useNavigate } from "react-router-dom";
import safetyBlockBg from "../../assets/safety-block.jpeg";
import {
  FileText, Tag, MessageCircle, Bell, Bookmark, HeadphonesIcon, HelpCircle,
  Settings, MoreHorizontal, ChevronDown, ChevronRight,
} from "lucide-react";
import type { Page } from "../types";
import { CATEGORIES, CATEGORY_TREE } from "../constants";
import { CATEGORY_IMAGES, CATEGORY_ALL_IMAGE } from "../categoryImages";
import { useLang } from "../i18n";
import { translateCategory } from "../i18n/categories";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  unreadCount: number;
  selectedCategory: string | null;
  onCategorySelect: (category: string | null) => void;
  totalUnreadMessages?: number;
  wishlistNewCount?: number;
  onMarkWishlistSuggestionsAsViewed?: () => void;
}

export default function Sidebar({
  currentPage, onNavigate, unreadCount, selectedCategory, onCategorySelect,
  totalUnreadMessages = 0, wishlistNewCount = 0,
}: SidebarProps) {
  const navigate = useNavigate();
  const { t, lang } = useLang();
  const [openCat, setOpenCat] = useState<string | null>(selectedCategory);

  const navItems: { icon: any; label: string; page: Page }[] = [
    { icon: FileText, label: t("allListings"), page: "home" },
    { icon: Tag, label: t("catalog"), page: "categories" },
    { icon: MessageCircle, label: t("chats"), page: "chat" },
    { icon: Bell, label: t("notifications"), page: "notifications" },
    { icon: Bookmark, label: t("favorites"), page: "favorites" },
    { icon: HeadphonesIcon, label: t("support"), page: "support" },
    { icon: HelpCircle, label: "FAQ", page: "faq" },
    { icon: Settings, label: t("settings"), page: "settings" },
  ];

  const goCatalog = (category?: string, sub?: string) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (sub) params.set("sub", sub);
    const qs = params.toString();
    onCategorySelect(category || null);
    navigate(qs ? `/categories?${qs}` : "/categories");
  };

  const handleAllClick = () => {
    onCategorySelect(null);
    setOpenCat(null);
    navigate("/categories");
  };

  const toggleCat = (cat: string) => {
    setOpenCat(prev => (prev === cat ? null : cat));
  };

  return (
    <aside className="hidden lg:flex flex-col gap-4 shrink-0" style={{ width: 250 }}>
      {/* МЕНЮ */}
      <div className="rounded-2xl overflow-hidden border border-border" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="px-4 py-3 border-b border-border" style={{ backgroundColor: "rgba(22,72,132,0.04)" }}>
          <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0F172A", letterSpacing: "0.06em" }}>МЕНЮ</span>
        </div>
        {navItems.map(({ icon: Icon, label, page }) => (
          <button
            key={page}
            onClick={() => onNavigate(page)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all relative"
            style={{
              backgroundColor: currentPage === page ? "#4F46E5" : "transparent",
              color: currentPage === page ? "#FFFFFF" : "#0F172A",
              fontSize: "0.84rem",
              backgroundImage: (currentPage === page) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
            }}
          >
            <Icon size={15} color={currentPage === page ? "#FFFFFF" : "#475569"} />
            <span className="flex-1">{label}</span>
            {page === "notifications" && unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-lg" style={{ fontSize: "0.62rem", backgroundColor: "#3D63F5", color: "#FFFFFF" }}>
                {unreadCount}
              </span>
            )}
            {page === "chat" && totalUnreadMessages > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-xs" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.62rem" }}>
                {totalUnreadMessages > 99 ? "99+" : totalUnreadMessages}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Категории с подкатегориями */}
      <div className="rounded-2xl overflow-hidden border border-border" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="px-4 py-3 border-b border-border" style={{ backgroundColor: "rgba(22,72,132,0.04)" }}>
          <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0F172A", letterSpacing: "0.06em" }}>{t("categories")}</span>
        </div>
        <div className="py-1 max-h-[60vh] overflow-y-auto">
          <button
            onClick={handleAllClick}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all"
            style={{
              backgroundColor: !selectedCategory ? "rgba(22,72,132,0.08)" : "transparent",
              color: !selectedCategory ? "#164884" : "#0F172A",
              fontSize: "0.82rem",
            }}
          >
            <img src={CATEGORY_ALL_IMAGE} alt="" style={{ width: 28, height: 28, objectFit: "contain", borderRadius: 6 }} />
            <span>{t("allCategories")}</span>
          </button>

          {CATEGORIES.map((cat) => {
            const isOpen = openCat === cat;
            const isActive = selectedCategory === cat;
            const groups = CATEGORY_TREE[cat] ?? [];

            return (
              <div key={cat}>
                <button
                  onClick={() => {
                    toggleCat(cat);
                    goCatalog(cat);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all"
                  style={{
                    backgroundColor: isActive ? "#4F46E5" : "transparent",
                    color: isActive ? "#FFFFFF" : "#0F172A",
                    fontSize: "0.82rem",
                    fontWeight: isActive ? 600 : 400,
                    backgroundImage: (isActive) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                  }}
                >
                  {isOpen
                    ? <ChevronDown size={14} color={isActive ? "#FFFFFF" : "#475569"} />
                    : <ChevronRight size={14} color={isActive ? "#FFFFFF" : "#475569"} />}
                  <img
                    src={CATEGORY_IMAGES[cat] || CATEGORY_ALL_IMAGE}
                    alt=""
                    style={{ width: 28, height: 28, objectFit: "contain", borderRadius: 6, flexShrink: 0 }}
                  />
                  <span className="flex-1">{translateCategory(cat, lang)}</span>
                </button>

                {isOpen && (
                  <div style={{ backgroundColor: "#F8FAFC" }}>
                    {groups.map((g) => (
                      <div key={g.name}>
                        <button
                          onClick={() => goCatalog(cat, g.name)}
                          className="w-full text-left px-4 pl-9 py-1.5 transition-all"
                          style={{ fontSize: "0.75rem", color: "#0F172A", fontWeight: 600 }}
                        >
                          {g.name}
                        </button>
                        {g.items.map((item) => (
                          <button
                            key={item}
                            onClick={() => goCatalog(cat, `${g.name}::${item}`)}
                            className="w-full text-left px-4 pl-11 py-1 transition-all hover:opacity-80"
                            style={{ fontSize: "0.72rem", color: "#475569" }}
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Безопасность */}
      <div className="rounded-2xl border border-border p-4" style={{ backgroundImage: `url(${safetyBlockBg})`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}>
        <div className="flex items-center gap-2 mb-1">
          <span style={{ fontSize: "0.83rem", fontWeight: 600, color: "#0F172A" }}>{t("safeDeals")}</span>
        </div>
        <p style={{ fontSize: "0.72rem", color: "#475569", lineHeight: 1.5 }}>
          {t("safeDealsText")}
        </p>
      </div>
    </aside>
  );
}
