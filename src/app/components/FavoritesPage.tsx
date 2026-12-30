import { Bookmark, Heart, Package } from "lucide-react";
import type { AppProps } from "../types";
import { categoryImage } from "../categoryImages";
import { useLang } from "../i18n";

export default function FavoritesPage({
  approvedListings, favorites, onToggleFavorite, onNavigate, requireAuth,
}: AppProps) {
  const { t } = useLang();
  const favListings = (approvedListings || []).filter(l => favorites?.includes(l.id));

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1
        className="mb-6"
        style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.7rem", fontWeight: 700 }}
      >
        {t("favoritesTitle")}{" "}
        {favListings.length > 0 && (
          <span style={{ fontSize: "1rem", color: "#475569" }}>({favListings.length})</span>
        )}
      </h1>

      {favListings.length === 0 ? (
        <div
          className="rounded-2xl border border-border p-10 text-center"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <Bookmark size={40} style={{ color: "#6B7283", margin: "0 auto 12px" }} />
          <h3 style={{ color: "#0F172A", marginBottom: 8 }}>{t("favoritesEmpty")}</h3>
          <p style={{ color: "#475569", fontSize: "0.9rem", marginBottom: 20 }}>
            {t("favoritesEmptyHint")}
          </p>
          <button
            onClick={() => onNavigate("categories")}
            className="px-6 py-2.5 rounded-xl"
            style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.9rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
          >
            {t("goToCatalog")}
          </button>
        </div>
      ) : (
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))" }}
        >
          {favListings.map((listing) => {
            const hasPhoto = listing.photos?.length > 0;
            const price =
              listing.byAgreement
                ? t("byAgreement")
                : listing.price || listing.exchange
                  ? `${listing.price || listing.exchange} BYN`
                  : "—";

            return (
              <div
                key={listing.id}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("button")) return;
                  onNavigate("listing-detail", { listingId: listing.id });
                }}
                className="rounded-2xl overflow-hidden border border-border transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer group"
                style={{ backgroundColor: "#FFFFFF" }}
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
                      if (requireAuth) requireAuth(() => onToggleFavorite(listing.id));
                      else onToggleFavorite(listing.id);
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all z-20 shadow-sm"
                    style={{ backgroundColor: "#FFFFFF" }}
                    title={t("inFavorite")}
                  >
                    <Heart size={14} fill="#3D63F5" style={{ color: "#3D63F5" }} />
                  </button>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                    <span
                      className="px-4 py-2 rounded-xl"
                      style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.82rem", fontWeight: 500 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
                    >
                      Подробнее
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="mb-1 text-xs text-muted-foreground">
                    {listing.category}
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
                    <div className="text-lg font-bold" style={{ color: "#0F172A" }}>{price}</div>
                    <div className="text-xs text-muted-foreground">
                      {listing.days ? `Срок: ${listing.days} дн.` : new Date(listing.createdAt).toLocaleDateString("ru-RU")}
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground truncate" data-no-i18n>{listing.userName}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
