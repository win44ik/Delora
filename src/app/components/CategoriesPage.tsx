import { useMemo, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BookOpen, Monitor, Palette, Camera, Heart, Sparkles,
  BriefcaseBusiness, Search, Package, ChevronLeft, ChevronRight, Layers, Plus,
} from "lucide-react";
import type { AppProps, AppListing } from "../types";
import { CATEGORIES, CATEGORY_TREE } from "../constants";
import { categoryImage } from "../categoryImages";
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

const ITEMS_PER_PAGE = 9;

const SORT_IDS = ["newest", "cheap", "expensive", "fast"] as const;

function parsePrice(l: AppListing): number {
  if (l.byAgreement) return Number.POSITIVE_INFINITY;
  const raw = (l.price || l.exchange || "").toString().replace(/[^\d.,]/g, "").replace(",", ".");
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
}

function parseDays(l: AppListing): number {
  const n = parseInt(String(l.days || ""), 10);
  return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
}

const fieldStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 11,
  border: "1.5px solid #D8DEE9",
  backgroundColor: "#fff",
  color: "#0F172A",
  fontSize: "0.85rem",
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "0.72rem",
  fontWeight: 600,
  color: "#475569",
  marginBottom: 6,
  letterSpacing: "0.04em",
};

export default function CategoriesPage({
  approvedListings, favorites, onToggleFavorite, onNavigate,
  selectedCategory, onCategorySelect, requireAuth,
}: AppProps) {
  const { t, lang } = useLang();
  const SORT_OPTIONS = [
    { id: "newest", label: t("newest") },
    { id: "oldest", label: t("oldest") },
    { id: "cheap", label: t("cheap") },
    { id: "expensive", label: t("expensive") },
    { id: "fast", label: t("byDays") },
  ];
  const [params, setParams] = useSearchParams();

  // Читаем фильтры из URL (не из selectedCategory — иначе «Все категории» не сбрасывается)
  const kindFilter = (params.get("kind") as "all" | "order" | "service") || "all";
  const category = params.get("category") || "";
  const subcategory = params.get("sub") || "";
  const searchQuery = params.get("q") || "";
  const minPrice = params.get("min") || "";
  const maxPrice = params.get("max") || "";
  const days = params.get("days") || "";
  const sort = params.get("sort") || "newest";
  const page = Math.max(1, parseInt(params.get("page") || "1", 10) || 1);

  // Синхронизация категории с родителем (App)
  useEffect(() => {
    if (onCategorySelect) {
      onCategorySelect(category || null);
    }
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  const setFilter = useCallback((patch: Record<string, string | null>, resetPage = true) => {
    setParams(prev => {
      const next = new URLSearchParams(prev);
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "" || v === "all" || (k === "sort" && v === "newest") || (k === "page" && v === "1")) {
          if (k === "kind" && v === "all") next.delete(k);
          else if (k === "sort" && v === "newest") next.delete(k);
          else if (k === "page" && (v === "1" || v === null)) next.delete(k);
          else if (k === "category" || k === "sub" || !v) next.delete(k);
          else next.set(k, v);
        } else {
          next.set(k, v);
        }
      }
      if (resetPage && !("page" in patch)) {
        next.delete("page");
      }
      return next;
    }, { replace: true });
  }, [setParams]);

  const filtered = useMemo(() => {
    let list = [...approvedListings];

    if (kindFilter !== "all") {
      list = list.filter(l => (l.kind || "service") === kindFilter);
    }
    if (category) {
      list = list.filter(l => l.category === category);
    }
    if (subcategory) {
      list = list.filter(l => {
        const sub = (l.subcategory || "").toString();
        return (
          sub === subcategory ||
          sub.startsWith(subcategory + "::") ||
          subcategory.startsWith(sub + "::") ||
          sub.startsWith(subcategory) ||
          sub.includes(subcategory)
        );
      });
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(l => {
        const sub = (l.subcategory || "").toString().toLowerCase().replace(/::/g, " ");
        return (
          l.title.toLowerCase().includes(q) ||
          (l.description || "").toLowerCase().includes(q) ||
          (l.category || "").toLowerCase().includes(q) ||
          sub.includes(q)
        );
      });
    }
    if (minPrice) {
      const min = Number(minPrice);
      list = list.filter(l => parsePrice(l) >= min);
    }
    if (maxPrice) {
      const max = Number(maxPrice);
      list = list.filter(l => parsePrice(l) <= max);
    }
    if (days) {
      const d = Number(days);
      list = list.filter(l => parseDays(l) <= d);
    }

    list.sort((a, b) => {
      if (sort === "cheap") return parsePrice(a) - parsePrice(b);
      if (sort === "expensive") return parsePrice(b) - parsePrice(a);
      if (sort === "fast") return parseDays(a) - parseDays(b);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return list;
  }, [approvedListings, category, subcategory, searchQuery, minPrice, maxPrice, days, sort, kindFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const pageSafe = Math.min(page, totalPages);
  const paginated = filtered.slice((pageSafe - 1) * ITEMS_PER_PAGE, pageSafe * ITEMS_PER_PAGE);

  const handleCreate = () => {
    if (requireAuth) requireAuth(() => onNavigate("create"));
    else onNavigate("create");
  };

  const groups = category ? (CATEGORY_TREE[category] ?? []) : [];

  const resetAll = () => {
    setParams({}, { replace: true });
    if (onCategorySelect) onCategorySelect(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.6rem", fontWeight: 700 }}>
            {kindFilter === "order" ? t("orders") : kindFilter === "service" ? t("services") : "Каталог"}
          </h1>
          <p style={{ fontSize: "0.85rem", color: "#475569", marginTop: 4 }}>
            Поиск заказов и услуг · {filtered.length} найдено
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl"
          style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.88rem", fontWeight: 600 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
        >
          <Plus size={16} /> {t(kindFilter === "order" ? "createOrder" : "createService")}
        </button>
      </div>

      {/* Kind tabs */}
      <div className="flex gap-2 mb-5">
        {([
          { id: "all", label: t("all") },
          { id: "service", label: t("services") },
          { id: "order", label: t("orders") },
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => setFilter({ kind: t.id === "all" ? null : t.id, sub: null })}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{
              backgroundColor: kindFilter === t.id ? "#3D63F5" : "#FFFFFF",
              color: kindFilter === t.id ? "#FFFFFF" : "#0F172A",
              border: kindFilter === t.id ? "none" : "1px solid #E2E8F0",
              backgroundImage: (kindFilter === t.id) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[260px_1fr] items-start">
        {/* Sidebar filters */}
        <aside className="rounded-2xl border border-border p-4 space-y-4 sticky top-4" style={{ backgroundColor: "#FFFFFF" }}>
          <div>
            <label style={labelStyle}>{t("search")}</label>
            <div className="relative">
              <Search size={15} style={{ position: "absolute", left: 12, top: 13, color: "#475569" }} />
              <input
                value={searchQuery}
                onChange={e => setFilter({ q: e.target.value || null })}
                placeholder={t("search")}
                style={{ ...fieldStyle, paddingLeft: 34 }}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>{t("category")}</label>
            <select
              value={category}
              onChange={e => setFilter({ category: e.target.value || null, sub: null })}
              style={fieldStyle}
            >
              <option value="">{t("allCategories")}</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{translateCategory(c, lang)}</option>)}
            </select>
          </div>

          <div>
            <label style={labelStyle}>{t("subcategory")}</label>
            <select
              value={subcategory}
              onChange={e => setFilter({ sub: e.target.value || null })}
              style={fieldStyle}
              disabled={!category}
            >
              <option value="">—</option>
              {groups.map(g => (
                <optgroup key={g.name} label={g.name}>
                  <option value={g.name}>{g.name}</option>
                  {g.items.map(item => (
                    <option key={item} value={`${g.name}::${item}`}>{item}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label style={labelStyle}>{t("priceFrom")}</label>
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={e => setFilter({ min: e.target.value || null })}
                style={fieldStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>{t("priceTo")}</label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={e => setFilter({ max: e.target.value || null })}
                style={fieldStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>{t("days")}</label>
            <select
              value={days}
              onChange={e => setFilter({ days: e.target.value || null })}
              style={fieldStyle}
            >
              <option value="">—</option>
              {[1, 3, 7, 14, 30].map(n => <option key={n} value={String(n)}>{n}</option>)}
            </select>
          </div>

          <button
            type="button"
            onClick={resetAll}
            className="w-full py-2.5 rounded-xl text-sm"
            style={{ border: "1.5px solid #D8DEE9", color: "#0F172A", backgroundColor: "#fff" }}
          >
            {t("resetFilters")}
          </button>
        </aside>

        {/* Results */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <select
              value={sort}
              onChange={e => setFilter({ sort: e.target.value })}
              style={{ ...fieldStyle, width: "auto", minWidth: 180 }}
            >
              {SORT_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>

          {paginated.length === 0 ? (
            <div className="rounded-2xl border border-border p-10 text-center" style={{ backgroundColor: "#FFFFFF" }}>
              <Layers size={36} style={{ color: "#6B7283", margin: "0 auto 12px" }} />
              <p style={{ color: "#0F172A", fontWeight: 600, marginBottom: 6 }}>Ничего не найдено</p>
              <p style={{ color: "#475569", fontSize: "0.85rem" }}>{t("changeFilters")}</p>
              <button
                onClick={handleCreate}
                className="mt-4 px-5 py-2.5 rounded-xl"
                style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.88rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
              >
                {t("createListing")}
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {paginated.map(listing => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isFavorite={favorites.includes(listing.id)}
                  onOpen={() => onNavigate("listing-detail", { listingId: listing.id })}
                  onToggleFavorite={() => {
                    if (requireAuth) requireAuth(() => onToggleFavorite(listing.id));
                    else onToggleFavorite(listing.id);
                  }}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => setFilter({ page: String(Math.max(1, pageSafe - 1)) }, false)}
                disabled={pageSafe === 1}
                className="p-2 rounded-xl border border-border disabled:opacity-40"
                style={{ color: "#0F172A", backgroundColor: "#FFFFFF" }}
              >
                <ChevronLeft size={18} />
              </button>
              <span style={{ fontSize: "0.85rem", color: "#475569" }}>
                {pageSafe} / {totalPages}
              </span>
              <button
                onClick={() => setFilter({ page: String(Math.min(totalPages, pageSafe + 1)) }, false)}
                disabled={pageSafe === totalPages}
                className="p-2 rounded-xl border border-border disabled:opacity-40"
                style={{ color: "#0F172A", backgroundColor: "#FFFFFF" }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ListingCard({
  listing, isFavorite, onOpen, onToggleFavorite,
}: {
  listing: AppListing;
  isFavorite: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
}) {
  const { t, lang } = useLang();
  const hasPhoto = listing.photos?.length > 0;
  const priceLabel = listing.byAgreement
    ? t("byAgreement")
    : (listing.price || listing.exchange)
      ? `${listing.price || listing.exchange} BYN`
      : "—";

  return (
    <div
      className="rounded-2xl overflow-hidden border border-border transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer group"
      style={{ backgroundColor: "#FFFFFF" }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        onOpen();
      }}
    >
      <div className="relative" style={{ aspectRatio: "4/3", backgroundColor: "#EEF2F8" }}>
        {hasPhoto ? (
          <img
            src={listing.photos[0]}
            alt={listing.title}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: "#F1F5F9" }}>
            <img src={categoryImage(listing.category)} alt="" className="w-28 h-28 object-contain rounded-2xl" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span
            className="px-2.5 py-1 rounded-lg"
            style={{ fontSize: "0.7rem", backgroundColor: "#3D63F5", color: "#FFFFFF", fontWeight: 500 }}
          >
            {listing.kind === "order" ? t("order") : t("service")}
          </span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onToggleFavorite();
          }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all z-20 shadow-sm"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <Heart size={14} fill={isFavorite ? "#3D63F5" : "none"} style={{ color: "#3D63F5" }} />
        </button>
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
          <span
            className="px-4 py-2 rounded-xl"
            style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.82rem", fontWeight: 500 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
          >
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
        <h3 className="mb-2 line-clamp-2" style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0F172A" }} data-no-i18n>
          {listing.title}
        </h3>
        <p className="line-clamp-2 mb-3" style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.5 }} data-no-i18n>
          {listing.description}
        </p>
        <div className="flex items-end justify-between gap-2 pt-3 border-t border-border">
          <div className="text-lg font-bold" style={{ color: "#0F172A" }}>
            {priceLabel}
          </div>
          <div className="text-xs text-muted-foreground">
            {listing.days ? `Срок: ${listing.days} дн.` : new Date(listing.createdAt).toLocaleDateString("ru-RU")}
          </div>
        </div>
        <div className="mt-2 text-xs text-muted-foreground truncate" data-no-i18n>{listing.userName}</div>
      </div>
    </div>
  );
}
