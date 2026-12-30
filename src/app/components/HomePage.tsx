import heroByn from "../../assets/hero-byn.jpg";
import heroMobile from "../../assets/hero-mobile.png";
import { CATEGORY_IMAGES, categoryImage } from "../categoryImages";
import Snowfall from "./Snowfall";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BookOpen, Monitor, Palette, Camera, Heart, Sparkles, RefreshCw,
  ShieldCheck, Package, MapPin, Calendar, BriefcaseBusiness,
  Bell, MessageCircle, Bookmark, HelpCircle, Settings, HeadphonesIcon,
  Tag, FileText, ChevronLeft, ChevronRight, Search, X, Trash2,
} from "lucide-react";
import type { AppProps, AppListing } from "../types";
import { CATEGORIES } from "../constants";
import { useLang } from "../i18n";
import { translateCategory } from "../i18n/categories";

const categoryIcons: Record<string, any> = {
  "Дизайн": Palette,
  "Разработка и IT": Monitor,
  "Тексты и переводы": BookOpen,
  "SEO и трафик": Search,
  "Соцсети и маркетинг": Heart,
  "Аудио, видео, съёмка": Camera,
  "Бизнес и жизнь": BriefcaseBusiness,
};

const navItemDefs = [
  { icon: FileText,       labelKey: "allListings" as const, page: "home" },
  { icon: Tag,            labelKey: "categories" as const,  page: "categories" },
  { icon: MessageCircle,  labelKey: "chats" as const,       page: "chat" },
  { icon: Bell,           labelKey: "notifications" as const, page: "notifications" },
  { icon: Bookmark,       labelKey: "favorites" as const,   page: "favorites" },
  { icon: HeadphonesIcon, labelKey: "support" as const,     page: "support" },
  { icon: HelpCircle,     labelKey: "faq" as const,         page: "faq" },
  { icon: Settings,       labelKey: "settings" as const,    page: "settings" },
] as const;

const ITEMS_PER_PAGE = 6;

function Plus({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export default function HomePage({
  currentPage, approvedListings, favorites, unreadCount, selectedCity,
  onNavigate, onToggleFavorite, requireAuth, isAdmin, onDeleteListing
}: AppProps) {
  const { t, lang } = useLang();

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [catPage, setCatPage] = useState(0);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);
  const [params, setParams] = useSearchParams();
  const kind = params.get("kind");
  const sort = params.get("sort") || "new";
  const [maxPrice, setMaxPrice] = useState("");
  useEffect(() => setPage(1), [kind, sort, maxPrice]);
  const priceOf = (l: AppListing) => parseFloat((l.price || l.exchange || "").replace(/\s/g, "").replace(",", ".")) || 0;
  let displayed = activeCategory
    ? approvedListings.filter(l => l.category === activeCategory)
    : approvedListings;

  if (searchQuery.trim() !== "") {
    const q = searchQuery.toLowerCase();
    displayed = displayed.filter(l =>
      (l.title || "").toLowerCase().includes(q) ||
      (l.description || "").toLowerCase().includes(q) ||
      (l.category || "").toLowerCase().includes(q) ||
      String(l.subcategory || "").toLowerCase().includes(q)
    );
  }

  displayed = displayed
    .filter(l => (!kind || l.kind === kind) && (!maxPrice || (priceOf(l) > 0 && priceOf(l) <= Number(maxPrice))))
    .sort((a, b) => {
      if (sort === "new") return +new Date(b.createdAt) - +new Date(a.createdAt);
      if (sort === "old") return +new Date(a.createdAt) - +new Date(b.createdAt);
      const x = priceOf(a), y = priceOf(b);
      if (!x || !y) return x ? -1 : y ? 1 : 0;
      return sort === "cheap" ? x - y : y - x;
    });

  const totalItems = displayed.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const paginatedListings = displayed.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleCategoryChange = (cat: string | null) => {
    setActiveCategory(cat);
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setPage(1);
  };

  const handleCreateListing = () => {
    if (requireAuth) requireAuth(() => onNavigate("create"));
    else onNavigate("create");
  };
  const handleChat = () => {
    if (requireAuth) requireAuth(() => onNavigate("chat"));
    else onNavigate("chat");
  };
  const handleFavorites = () => {
    if (requireAuth) requireAuth(() => onNavigate("favorites"));
    else onNavigate("favorites");
  };
  const handleNotifications = () => {
    if (requireAuth) requireAuth(() => onNavigate("notifications"));
    else onNavigate("notifications");
  };
  const handleSupport = () => {
    if (requireAuth) requireAuth(() => onNavigate("support"));
    else onNavigate("support");
  };

  return (
    <div className="w-full">
      {/* Hero — один блок с фоном */}
      <section
        className="home-hero-section relative overflow-hidden rounded-[24px] mb-8"
        style={{
          minHeight: 280,
          backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.82) 42%, rgba(255,255,255,0.25) 62%, rgba(255,255,255,0.08) 100%), url(${heroByn})`,
          backgroundSize: "cover",
          backgroundPosition: "right center",
          backgroundRepeat: "no-repeat",
          border: "1px solid #E8EEF7",
          boxShadow: "0 4px 24px rgba(22, 72, 132, 0.08)",
        }}
      >
        <Snowfall count={28} opacity={0.45} />
        <style>{`
          @media (max-width: 767px) {
            .home-hero-section {
              background-image: url(${heroMobile}) !important;
              background-size: cover !important;
              background-position: center !important;
              background-repeat: no-repeat !important;
              width: 100%;
              max-width: 100%;
              box-sizing: border-box;
            }
          }
          @media (max-width: 639px) {
            .hero-cat-slide {
              display: grid !important;
              grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
              width: 100% !important;
              min-width: 100% !important;
              max-width: 100% !important;
              box-sizing: border-box;
            }
            .hero-cat-slide > button {
              grid-column: span 2 / span 2;
              min-width: 0;
              width: auto;
            }
            .hero-cat-slide > button:nth-child(3) {
              grid-column: 2 / 4;
            }
          }
        `}</style>
        <div className="relative z-[1] grid lg:grid-cols-[1.35fr_0.85fr] gap-4 p-5 md:p-7 items-stretch">
          {/* Левая часть: бренд + категории */}
          <div className="flex flex-col min-w-0">
            <h1
              style={{
                fontSize: "clamp(1.75rem, 4vw, 2.35rem)",
                fontWeight: 800,
                color: "#0F2A5C",
                lineHeight: 1.15,
                textShadow: "0 1px 0 rgba(255,255,255,0.8)",
              }}
            >
              Delora
            </h1>
            <p style={{ color: "#334155", fontSize: "0.95rem", marginTop: 4, fontWeight: 500 }}>
              {t("freelanceBY")}
            </p>

            {/* Карусель категорий */}
            <div className="mt-5 flex-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Назад"
                  disabled={catPage <= 0}
                  onClick={() => setCatPage((p) => Math.max(0, p - 1))}
                  className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-30"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.95)",
                    border: "1px solid #E2E8F0",
                    color: "#0F172A",
                    boxShadow: "0 2px 8px rgba(15,23,42,0.08)",
                  }}
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="flex-1 min-w-0 overflow-hidden">
                  <div
                    className="flex transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${catPage * 100}%)` }}
                  >
                    {Array.from({ length: Math.ceil(CATEGORIES.length / 3) }).map((_, pageIdx) => (
                      <div
                        key={pageIdx}
                        className="hero-cat-slide grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0"
                        style={{ width: "100%", minWidth: "100%" }}
                      >
                        {CATEGORIES.slice(pageIdx * 3, pageIdx * 3 + 3).map((cat) => {
                          const active = activeCategory === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => handleCategoryChange(active ? null : cat)}
                              className="flex flex-col items-center text-center gap-2 p-3 rounded-2xl transition-all"
                              style={{
                                backgroundColor: active ? "rgba(61,99,245,0.14)" : "rgba(255,255,255,0.92)",
                                border: active ? "1.5px solid #3D63F5" : "1px solid rgba(226,232,240,0.95)",
                                boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
                              }}
                            >
                              <div
                                className="flex items-center justify-center rounded-2xl overflow-hidden"
                                style={{ width: 96, height: 96, backgroundColor: "#F8FAFC" }}
                              >
                                <img
                                  src={CATEGORY_IMAGES[cat] || categoryImage(cat)}
                                  alt={cat}
                                  style={{ width: 88, height: 88, objectFit: "contain" }}
                                />
                              </div>
                              <span
                                style={{
                                  fontSize: "0.78rem",
                                  fontWeight: active ? 700 : 600,
                                  color: active ? "#1D4ED8" : "#0F172A",
                                  lineHeight: 1.25,
                                  maxWidth: 110,
                                }}
                              >
                                {translateCategory(cat, lang)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Вперёд"
                  disabled={catPage >= Math.ceil(CATEGORIES.length / 3) - 1}
                  onClick={() =>
                    setCatPage((p) => Math.min(Math.ceil(CATEGORIES.length / 3) - 1, p + 1))
                  }
                  className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-30"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.95)",
                    border: "1px solid #E2E8F0",
                    color: "#0F172A",
                    boxShadow: "0 2px 8px rgba(15,23,42,0.08)",
                  }}
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              <div className="flex justify-center gap-1.5 mt-3">
                {Array.from({ length: Math.ceil(CATEGORIES.length / 3) }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Страница ${i + 1}`}
                    onClick={() => setCatPage(i)}
                    className="rounded-full transition-all"
                    style={{
                      width: i === catPage ? 18 : 7,
                      height: 7,
                      backgroundColor: i === catPage ? "#3D63F5" : "rgba(148,163,184,0.7)",
                      border: "none",
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Правая часть: оплата BYN */}
          <div className="flex flex-col justify-between gap-4 lg:pl-2">
            <div
              className="rounded-2xl p-4 md:p-5"
              style={{
                backgroundColor: "rgba(255,255,255,0.88)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.7)",
                boxShadow: "0 8px 24px rgba(15,23,42,0.1)",
              }}
            >
              <h2
                style={{
                  fontSize: "1.15rem",
                  fontWeight: 800,
                  color: "#0F172A",
                  marginBottom: 6,
                }}
              >
                {t("payInByn")}
              </h2>
              <p style={{ fontSize: "0.82rem", color: "#334155", lineHeight: 1.55, fontWeight: 500 }}>
                {t("payInBynText")}
              </p>
              <button
                type="button"
                onClick={() => onNavigate("safety")}
                className="mt-4 px-4 py-2 rounded-full text-sm font-semibold transition-all"
                style={{
                  backgroundColor: "#FFFFFF",
                  color: "#1D4ED8",
                  border: "1.5px solid #C7D2FE",
                  boxShadow: "0 2px 8px rgba(29,78,216,0.12)",
                }}
              >
                {t("payInBynBtn")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Поиск + фильтры */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="search-bar flex items-center gap-2 rounded-2xl bg-white px-4 py-3">
          <Search size={18} style={{ color: "#94A3B8", flexShrink: 0 }} />
          <input
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder={t("searchPlaceholder")}
            className="flex-1 text-sm bg-transparent"
            style={{ color: "#0F172A", border: "none", outline: "none", boxShadow: "none" }}
          />
          {searchQuery && (
            <button type="button" onClick={clearSearch} className="p-1" style={{ color: "#94A3B8" }}>
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {([["", t("all")], ["order", t("orders")], ["service", t("services")]] as const).map(([k, label]) => (
            <button
              key={k || "all"}
              type="button"
              onClick={() => setParams(k ? { kind: k } : {})}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{
                backgroundColor: (kind ?? "") === k ? "#4F46E5" : "#FFFFFF",
                color: (kind ?? "") === k ? "#FFFFFF" : "#475569",
                border: (kind ?? "") === k ? "none" : "1px solid #E2E8F0",
                backgroundImage: ((kind ?? "") === k) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
              }}
            >
              {label}
            </button>
          ))}
          <select
            value={sort}
            onChange={(e) => {
              const p = new URLSearchParams(params);
              p.set("sort", e.target.value);
              setParams(p);
            }}
            className="ml-auto rounded-xl border px-3 py-2 text-sm outline-none bg-white"
            style={{ borderColor: "#E2E8F0", color: "#0F172A" }}
          >
            <option value="new">{t("newest")}</option>
            <option value="old">{t("oldest")}</option>
            <option value="cheap">{t("cheap")}</option>
            <option value="expensive">{t("expensive")}</option>
          </select>
        </div>
      </div>

      <h2 className="mb-4" style={{ fontSize: "1.15rem", fontWeight: 700, color: "#0F172A" }}>
        {activeCategory ? translateCategory(activeCategory, lang) : t("allListings")}{" "}
        <span style={{ color: "#94A3B8", fontWeight: 500 }}>{totalItems}</span>
      </h2>

      {totalItems === 0 ? (
        <div className="card-soft flex flex-col items-center justify-center py-16 text-center px-4">
          <RefreshCw size={28} style={{ color: "#94A3B8" }} />
          <h3 style={{ color: "#0F172A", marginTop: 12, fontWeight: 600 }}>
            {searchQuery || kind ? t("nothingFound") : t("noListingsYet")}
          </h3>
          <p style={{ fontSize: "0.85rem", color: "#64748B", maxWidth: 340, marginTop: 8, lineHeight: 1.6 }}>
            {searchQuery || kind ? t("changeQuery") : t("beFirst")}
          </p>
          <button
            type="button"
            onClick={handleCreateListing}
            className="mt-5 px-6 py-2.5 rounded-xl text-sm font-semibold"
            style={{ backgroundColor: "#4F46E5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
          >
            {t("createListing")}
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))" }}>
            {paginatedListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                isFavorite={(favorites || []).includes(listing.id)}
                onToggleFavorite={onToggleFavorite}
                onNavigate={onNavigate}
                requireAuth={requireAuth}
                isAdmin={isAdmin}
                onDeleteListing={onDeleteListing}
              />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-lg border"
                style={{ borderColor: "#E2E8F0", color: "#0F172A" }}
              >
                <ChevronLeft size={18} />
              </button>
              <span style={{ fontSize: "0.85rem", color: "#64748B" }}>
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-lg border"
                style={{ borderColor: "#E2E8F0", color: "#0F172A" }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ListingCard({  listing, isFavorite, onToggleFavorite, onNavigate, requireAuth, isAdmin, onDeleteListing }: {
  listing: AppListing;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onNavigate: (page: any, options?: any) => void;
  requireAuth?: (action: () => void) => void;
  isAdmin?: boolean;
  onDeleteListing?: (id: string) => void;
}) {
  const { t, lang } = useLang();
  const hasPhoto = (listing.photos?.length || 0) > 0;
  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (requireAuth) requireAuth(() => onToggleFavorite(listing.id));
    else onToggleFavorite(listing.id);
  };
  
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (window.confirm(`Удалить «${listing.title}"?\nЭто действие необратимо.`)) {
      if (onDeleteListing) {
        onDeleteListing(listing.id);
      }
    }
  };
  
  const handleCardClick = (e: React.MouseEvent) => {
    // Если клик был по кнопке – игнорируем
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    onNavigate("listing-detail", { listingId: listing.id });
  };
  
  return (
    <div className="rounded-2xl overflow-hidden border border-border transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer group"
      style={{ backgroundColor: "#FFFFFF" }}
      onClick={handleCardClick}>
     <div className="relative" style={{ aspectRatio: "4/3", backgroundColor: "#EEF2F8" }}>
  {hasPhoto
    ? <img src={listing.photos[0]} alt={listing.title} className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105" />
    : <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: "#F1F5F9" }}>
          <img src={categoryImage(listing.category)} alt="" className="w-28 h-28 object-contain rounded-2xl" />
        </div>
  }
  <div className="absolute top-3 left-3">
    <span className="px-2.5 py-1 rounded-lg" style={{ fontSize: "0.7rem", backgroundColor: "#3D63F5", color: "#FFFFFF", fontWeight: 500 }}>
      {listing.kind === "order" ? "Заказ" : "Услуга"}
    </span>
  </div>
        
        {isAdmin && onDeleteListing && (
          <button 
            onClick={handleDelete}
            className="absolute top-3 right-12 w-8 h-8 rounded-full flex items-center justify-center z-10"
            style={{ backgroundColor: "rgba(192,57,43,0.8)", color: "#FFFFFF" }}
          >
            <Trash2 size={14} />
          </button>
        )}
        
        <button 
          onClick={handleFavorite} 
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all z-20 shadow-sm" 
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <Heart size={14} fill={isFavorite ? "#3D63F5" : "none"} style={{ color: "#3D63F5" }} />
        </button>
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
          <span className="px-4 py-2 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.82rem", fontWeight: 500 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
            {t("details")}
          </span>
        </div>
      </div>
      <div className="p-4">
        <div className="mb-1 text-xs text-muted-foreground">
          {translateCategory(listing.category, lang)}
          {listing.subcategory
            ? ` · ${String(listing.subcategory).includes("::")
                ? String(listing.subcategory).split("::").pop()
                : listing.subcategory}`
            : ""}
        </div>
        <h3 className="mb-2 line-clamp-2" style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0F172A" }} data-no-i18n>{listing.title}</h3>
        <p className="line-clamp-2 mb-3" style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.5 }} data-no-i18n>{listing.description}</p>
        <div className="flex items-end justify-between gap-2 pt-3 border-t border-border">
          <div className="text-lg font-bold">
            {listing.byAgreement ? t("byAgreement") : (listing.price || listing.exchange) ? `${listing.price || listing.exchange} BYN` : "—"}
          </div>
          <div className="text-xs text-muted-foreground">{listing.days ? `Срок: ${listing.days} дн.` : new Date(listing.createdAt).toLocaleDateString("ru-RU")}</div>
        </div>
        <div className="mt-2 text-xs text-muted-foreground truncate" data-no-i18n>{listing.userName}</div>
      </div>
    </div>
  );
}