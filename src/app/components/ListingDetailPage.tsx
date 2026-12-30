import { ListingExtras } from "./Freelance";
import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../services/firebase";
import {
  ArrowLeft, Calendar, Package, RefreshCw, Heart, MessageCircle,
  Share2, Flag, User, ShieldCheck, ChevronLeft, ChevronRight, X, ZoomIn, Download,
} from "lucide-react";
import type { AppProps } from "../types";
import { categoryImage } from "../categoryImages";

function downloadDataUrl(dataUrl: string, filename: string) {
  try {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename || "file";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    window.open(dataUrl, "_blank");
  }
}

function photoFilename(dataUrl: string, index: number) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);/.exec(dataUrl || "");
  const mime = match?.[1] || "image/jpeg";
  const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : mime.includes("gif") ? "gif" : "jpg";
  return `photo-${index + 1}.${ext}`;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** ZIP store (без сжатия) — все файлы в одном архиве */
function buildZip(files: { name: string; data: Uint8Array }[]): Blob {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  const u16 = (n: number) => {
    const b = new Uint8Array(2);
    b[0] = n & 0xff;
    b[1] = (n >> 8) & 0xff;
    return b;
  };
  const u32 = (n: number) => {
    const b = new Uint8Array(4);
    b[0] = n & 0xff;
    b[1] = (n >> 8) & 0xff;
    b[2] = (n >> 16) & 0xff;
    b[3] = (n >> 24) & 0xff;
    return b;
  };
  const concat = (...arrs: Uint8Array[]) => {
    const len = arrs.reduce((s, a) => s + a.length, 0);
    const out = new Uint8Array(len);
    let o = 0;
    for (const a of arrs) {
      out.set(a, o);
      o += a.length;
    }
    return out;
  };

  const usedNames = new Set<string>();
  const uniqueName = (name: string) => {
    let n = name.replace(/[\\/]/g, "_") || "file";
    if (!usedNames.has(n)) {
      usedNames.add(n);
      return n;
    }
    const dot = n.lastIndexOf(".");
    const base = dot > 0 ? n.slice(0, dot) : n;
    const ext = dot > 0 ? n.slice(dot) : "";
    let i = 2;
    while (usedNames.has(`${base}-${i}${ext}`)) i++;
    const next = `${base}-${i}${ext}`;
    usedNames.add(next);
    return next;
  };

  for (const file of files) {
    const name = uniqueName(file.name);
    const nameBytes = enc.encode(name);
    const data = file.data;
    const local = concat(
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(data.length),
      u32(data.length),
      u16(nameBytes.length),
      u16(0),
      nameBytes,
      data
    );
    parts.push(local);

    const centralHeader = concat(
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(data.length),
      u32(data.length),
      u16(nameBytes.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      nameBytes
    );
    central.push(centralHeader);
    offset += local.length;
  }

  const centralDir = concat(...central);
  const end = concat(
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralDir.length),
    u32(offset),
    u16(0)
  );

  return new Blob([concat(...parts, centralDir, end)], { type: "application/zip" });
}

async function downloadAllAsZip(
  items: { name: string; dataUrl: string }[],
  zipName: string
) {
  const files: { name: string; data: Uint8Array }[] = [];
  for (const item of items) {
    if (!item.dataUrl) continue;
    try {
      files.push({ name: item.name, data: dataUrlToUint8Array(item.dataUrl) });
    } catch {
      /* skip broken */
    }
  }
  if (!files.length) {
    alert("Нет файлов для скачивания");
    return;
  }
  const blob = buildZip(files);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = zipName.endsWith(".zip") ? zipName : `${zipName}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function ListingDetailPage({
  selectedListingId, listings, users, currentUser, favorites,
  onNavigate, onToggleFavorite, onStartChat, onAddReport, requireAuth,
}: AppProps) {
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportComment, setReportComment] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageZoomed, setImageZoomed] = useState(false);
  const [shareTooltip, setShareTooltip] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<{ id: string; name: string; data: string }[]>([]);
  const [zipBusy, setZipBusy] = useState(false);

  const listing = listings.find(l => l.id === selectedListingId);
  const owner = listing
    ? (users.find(u => u.id === listing.userId) || {
        id: listing.userId,
        firstName: (listing.userName || "Пользователь").split(" ")[0] || "Пользователь",
        lastName: (listing.userName || "").split(" ").slice(1).join(" "),
        city: listing.city || "",
        avatar: null,
        bio: "",
        phone: "",
        email: "",
        isAdmin: false,
        createdAt: listing.createdAt || new Date().toISOString(),
      })
    : null;
  const isFavorite = listing ? favorites.includes(listing.id) : false;
  const ownerListings = owner ? listings.filter(l => l.userId === owner.id && l.status === "approved") : [];

  useEffect(() => {
    if (!listing?.id) {
      setAttachedFiles([]);
      return;
    }
    const unsub = onSnapshot(
      collection(db, "listings", listing.id, "files"),
      (snap) => {
        setAttachedFiles(
          snap.docs.map((d) => {
            const data = d.data() as { name?: string; data?: string };
            return { id: d.id, name: data.name || "file", data: data.data || "" };
          })
        );
      },
      () => setAttachedFiles([])
    );
    return unsub;
  }, [listing?.id]);

  const handleDownloadAllZip = async () => {
    if (!listing) return;
    setZipBusy(true);
    try {
      const items: { name: string; dataUrl: string }[] = [];
      (listing.photos || []).forEach((photo: string, idx: number) => {
        if (photo) items.push({ name: photoFilename(photo, idx), dataUrl: photo });
      });
      attachedFiles.forEach((f, idx) => {
        if (f.data) items.push({ name: f.name || `file-${idx + 1}`, dataUrl: f.data });
      });
      const safeTitle = (listing.title || "files").replace(/[^\w\u0400-\u04FF\- ]+/g, "").trim().slice(0, 40) || "files";
      await downloadAllAsZip(items, `${safeTitle}.zip`);
    } finally {
      setZipBusy(false);
    }
  };

  if (!listing || !owner) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="text-center py-16">
          <h2 style={{ fontSize: "1.2rem", color: "#0F172A", marginBottom: 8 }}>Заказ / услуга не найдено</h2>
          <button onClick={() => onNavigate("home")} className="px-4 py-2 rounded-xl mt-4"
            style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.86rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
            Вернуться на главную
          </button>
        </div>
      </div>
    );
  }

  const handleReport = async () => {
    if (!currentUser || !reportReason || !onAddReport) return;
    try {
      await onAddReport({
        reportType: "listing",
        targetId: listing.id,
        targetTitle: listing.title,
        listingId: listing.id,
        listingTitle: listing.title,
        reporterId: currentUser.id,
        reporterName: `${currentUser.firstName} ${currentUser.lastName}`.trim(),
        reason: reportReason,
        comment: reportComment,
      });
      setReportModalOpen(false);
      setReportReason("");
      setReportComment("");
      alert("Жалоба отправлена. Спасибо за вашу бдительность!");
    } catch {
      /* сообщение об ошибке показано в onAddReport */
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setShareTooltip(true);
    setTimeout(() => setShareTooltip(false), 2000);
  };

  const handleStartChat = () => {
    if (!currentUser) {
      if (requireAuth) {
        requireAuth(() => {
          onStartChat(owner.id, `${owner.firstName} ${owner.lastName}`.trim(), listing.title, listing.id);
        });
      }
      return;
    }
    onStartChat(owner.id, `${owner.firstName} ${owner.lastName}`.trim(), listing.title, listing.id);
  };

  const hasPhotos = listing.photos.length > 0;
  const nextImage = () => setCurrentImageIndex((currentImageIndex + 1) % listing.photos.length);
  const prevImage = () => setCurrentImageIndex((currentImageIndex - 1 + listing.photos.length) % listing.photos.length);

  // Функция для склонения слова "заказ или услугу"
  const getDeclension = (count: number) => {
    if (count % 10 === 1 && count % 100 !== 11) return "заказ или услугу";
    if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 10 || count % 100 >= 20)) return "заказы и услуги";
    return "публикаций";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Back button */}
      <button onClick={() => onNavigate("home")}
        className="flex items-center gap-2 mb-6 px-3 py-2 rounded-xl transition-all hover:bg-opacity-80"
        style={{ backgroundColor: "rgba(108,140,255,0.1)", color: "#164884", fontSize: "0.86rem" }}>
        <ArrowLeft size={16} /> Назад к объявлениям
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Gallery */}
          <div className="rounded-2xl overflow-hidden border border-border" style={{ backgroundColor: "#FFFFFF" }}>
            <div className="relative" style={{ height: 420, backgroundColor: "#EEF2F8" }}>
              {hasPhotos ? (
                <>
                  <img src={listing.photos[currentImageIndex]} alt={listing.title}
                    className="w-full h-full object-cover cursor-pointer"
                    onClick={() => setImageZoomed(true)} />
                  {listing.photos.length > 1 && (
                    <>
                      <button onClick={prevImage}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: "rgba(0,0,0,0.7)", color: "#FFFFFF" }}>
                        <ChevronLeft size={20} />
                      </button>
                      <button onClick={nextImage}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: "rgba(0,0,0,0.7)", color: "#FFFFFF" }}>
                        <ChevronRight size={20} />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg"
                        style={{ backgroundColor: "rgba(0,0,0,0.7)", fontSize: "0.75rem", color: "#FFFFFF" }}>
                        {currentImageIndex + 1} / {listing.photos.length}
                      </div>
                    </>
                  )}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setImageZoomed(true)}
                      className="w-9 h-9 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "rgba(0,0,0,0.7)", color: "#FFFFFF" }}
                      title="Увеличить"
                    >
                      <ZoomIn size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          listing.photos[currentImageIndex],
                          photoFilename(listing.photos[currentImageIndex], currentImageIndex)
                        )
                      }
                      className="w-9 h-9 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "rgba(0,0,0,0.7)", color: "#FFFFFF" }}
                      title="Скачать"
                    >
                      <Download size={16} />
                    </button>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: "#F1F5F9" }}>
                  <img src={categoryImage(listing.category)} alt="" className="w-40 h-40 object-contain" />
                </div>
              )}
              <div className="absolute top-3 right-3">
                <span className="px-3 py-1.5 rounded-lg" style={{ fontSize: "0.78rem", backgroundColor: "#3D63F5", color: "#FFFFFF", fontWeight: 500 }}>
                  {listing.category}
                  {listing.subcategory
                    ? ` · ${String(listing.subcategory).includes("::")
                        ? String(listing.subcategory).split("::").pop()
                        : listing.subcategory}`
                    : ""}
                </span>
              </div>
            </div>

            {/* Thumbnails */}
            {listing.photos.length > 1 && (
              <div className="p-3 flex gap-2 overflow-x-auto" style={{ backgroundColor: "rgba(255,255,255,0.02)" }}>
                {listing.photos.map((photo, idx) => (
                  <button key={idx} onClick={() => setCurrentImageIndex(idx)}
                    className="shrink-0 rounded-lg overflow-hidden border-2 transition-all"
                    style={{ width: 80, height: 80, borderColor: idx === currentImageIndex ? "#164884" : "transparent" }}>
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Изображения объявления (прочие файлы показаны в ListingExtras ниже) */}
          {hasPhotos && (
            <div className="rounded-2xl p-5 border border-border space-y-3" style={{ backgroundColor: "#FFFFFF" }}>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0F172A" }}>
                  Изображения ({listing.photos.length})
                </h3>
                <button
                  type="button"
                  disabled={zipBusy}
                  onClick={handleDownloadAllZip}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium"
                  style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", opacity: zipBusy ? 0.7 : 1 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
                >
                  <Download size={14} /> {zipBusy ? "Архив…" : "Скачать всё (ZIP)"}
                </button>
              </div>
              <div className="space-y-2">
                {listing.photos.map((photo, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-xl"
                    style={{ backgroundColor: "rgba(22,72,132,0.04)", border: "1px solid #E2E8F0" }}
                  >
                    <div
                      className="w-12 h-12 rounded-lg overflow-hidden shrink-0"
                      style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}
                    >
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-sm font-medium" style={{ color: "#0F172A" }}>
                        {photoFilename(photo, idx)}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#64748B" }}>Изображение</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadDataUrl(photo, photoFilename(photo, idx))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium shrink-0"
                      style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
                    >
                      <Download size={14} /> Скачать
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <ListingExtras listing={listing} user={currentUser} />

          {/* Info */}
          <div className="rounded-2xl p-6 border border-border" style={{ backgroundColor: "#FFFFFF" }}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h1 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "1.6rem", color: "#0F172A", marginBottom: 8 }} data-no-i18n>
                  {listing.title}
                </h1>
           <div className="flex flex-wrap items-center gap-3 text-sm" style={{ color: "#475569" }}>
  <div className="flex items-center gap-1.5">
    <Calendar size={14} />
    <span style={{ fontSize: "0.82rem" }}>{new Date(listing.createdAt).toLocaleDateString("ru-RU")}</span>
  </div>
  {listing.condition && (
    <span 
      className="px-2.5 py-1 rounded-lg text-xs font-medium"
      style={{ backgroundColor: "rgba(108,140,255,0.1)", color: "#164884" }}
    >
      {listing.condition}
    </span>
  )}
</div>
              </div>
            </div>

            <div className="mb-5 pb-5 border-b border-border">
              <h3 style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0F172A", marginBottom: 8 }}>Описание</h3>
              <p style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.7, whiteSpace: "pre-wrap" }} data-no-i18n>
                {listing.description}
              </p>
            </div>

            {/* Price info */}
            <div className="rounded-xl p-4" style={{ backgroundColor: "rgba(108,140,255,0.08)" }}>
              <div className="flex items-center gap-2 mb-3">
                <h3 style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0F172A" }}>
                  {listing.kind === "order" ? "Бюджет" : "Цена"}
                </h3>
              </div>
              <p style={{ fontSize: "0.88rem", color: "#0F172A", lineHeight: 1.6 }}>
                {listing.byAgreement
                  ? "Договорная — обсудите условия в чате"
                  : (listing.price || listing.exchange)
                    ? `${listing.price || listing.exchange} BYN`
                    : "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Actions */}
          <div className="rounded-2xl p-5 border border-border space-y-3" style={{ backgroundColor: "#FFFFFF" }}>
            <button
              onClick={handleStartChat}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl"
              style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.9rem", fontWeight: 600 , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
              <MessageCircle size={18} /> Написать в чат
            </button>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => requireAuth ? requireAuth(() => onToggleFavorite(listing.id)) : onToggleFavorite(listing.id)}
                className="flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-xl transition-all"
                style={{ backgroundColor: "#FFFFFF", color: "#3D63F5", border: "1.5px solid #E2E8F0" }}>
                <Heart size={18} fill={isFavorite ? "#3D63F5" : "none"} style={{ color: "#3D63F5" }} />
                <span style={{ fontSize: "0.68rem" }}>Избранное</span>
              </button>

              <button onClick={handleShare} className="relative flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-xl transition-all"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#475569" }}>
                <Share2 size={18} />
                <span style={{ fontSize: "0.68rem" }}>Поделиться</span>
                {shareTooltip && (
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg whitespace-nowrap"
                    style={{ backgroundColor: "#FFFFFF", color: "#0F172A", fontSize: "0.72rem", border: "1px solid #D8DEE9" }}>
                    Ссылка скопирована!
                  </div>
                )}
              </button>

              <button
                onClick={() => requireAuth ? requireAuth(() => setReportModalOpen(true)) : setReportModalOpen(true)}
                className="flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-xl transition-all"
                style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#475569" }}>
                <Flag size={18} />
                <span style={{ fontSize: "0.68rem" }}>Пожаловаться</span>
              </button>
            </div>
          </div>

          {/* Owner info */}
          <div className="rounded-2xl p-5 border border-border" style={{ backgroundColor: "#FFFFFF" }}>
            <h3 style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0F172A", marginBottom: 12, letterSpacing: "0.05em" }}>
              ВЛАДЕЛЕЦ ОБЪЯВЛЕНИЯ
            </h3>

            <button 
              onClick={() => onNavigate("public-profile", { userId: owner.id })}
              className="w-full flex items-start gap-3 p-3 rounded-xl transition-all hover:bg-opacity-80 text-left"
              style={{ backgroundColor: "rgba(108,140,255,0.06)" }}>
              <div className="shrink-0">
                {owner.avatar ? (
                  <img src={owner.avatar} alt="" className="w-14 h-14 rounded-full object-cover border border-border" />
                ) : (
                  <div className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.95rem", fontWeight: 600 }}>
                    {`${owner.firstName || ""} ${owner.lastName || ""}`.split(" ").map(w => w[0]).filter(Boolean).join("").slice(0,2).toUpperCase() || "?"}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0F172A", marginBottom: 3 }} data-no-i18n>
                  {owner.firstName} {owner.lastName}
                </div>
                <div className="flex items-center gap-3 text-xs" style={{ color: "#475569" }}>
                  <div style={{ fontSize: "0.72rem" }}>
                    На сайте с {new Date(owner.createdAt).toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}
                  </div>
                </div>
                <div style={{ fontSize: "0.72rem", color: "#164884", marginTop: 4 }}>
                  {ownerListings.length} {getDeclension(ownerListings.length)}
                </div>
                <div style={{ fontSize: "0.72rem", color: "#3D63F5", marginTop: 6, fontWeight: 500 }}>
                  Открыть профиль →
                </div>
              </div>
            </button>
          </div>

          {/* Safety tip */}
          <div className="rounded-2xl p-4 border border-border" style={{ backgroundColor: "rgba(108,140,255,0.06)" }}>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={16} style={{ color: "#164884" }} />
              <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0F172A" }}>Безопасность</span>
            </div>
            <p style={{ fontSize: "0.74rem", color: "#475569", lineHeight: 1.6 }}>
              Ведите переговоры только через встроенный чат платформы.
            </p>
          </div>
        </div>
      </div>

      {/* Report modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
          onClick={() => setReportModalOpen(false)}>
          <div className="rounded-2xl p-6 max-w-md w-full" style={{ backgroundColor: "#FFFFFF" }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A" }}>Пожаловаться на заказ или услугу</h3>
              <button onClick={() => setReportModalOpen(false)} style={{ color: "#475569" }}>
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label style={{ fontSize: "0.82rem", color: "#0F172A", fontWeight: 500, marginBottom: 6, display: "block" }}>
                  Причина жалобы
                </label>
                <select value={reportReason} onChange={e => setReportReason(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border outline-none"
                  style={{ backgroundColor: "#FFFFFF", fontSize: "0.86rem", color: "#0F172A" }}>
                  <option value="">Выберите причину</option>
                  <option value="spam">Спам</option>
                  <option value="fraud">Мошенничество</option>
                  <option value="inappropriate">Неподходящий контент</option>
                  <option value="rules">Нарушение правил сайта</option>
                  <option value="other">Другое</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.82rem", color: "#0F172A", fontWeight: 500, marginBottom: 6, display: "block" }}>
                  Комментарий (необязательно)
                </label>
                <textarea value={reportComment} onChange={e => setReportComment(e.target.value)}
                  placeholder="Опишите проблему подробнее..."
                  className="w-full px-4 py-3 rounded-xl border border-border outline-none resize-none"
                  style={{ backgroundColor: "#FFFFFF", fontSize: "0.86rem", color: "#0F172A", minHeight: 100 }} />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setReportModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl"
                  style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#0F172A", fontSize: "0.86rem" }}>
                  Отмена
                </button>
                <button onClick={handleReport} disabled={!reportReason}
                  className="flex-1 px-4 py-2.5 rounded-xl"
                  style={{ backgroundColor: reportReason ? "#3D63F5" : "#6B7283", color: "#FFFFFF", fontSize: "0.86rem" , backgroundImage: (reportReason) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                  Отправить жалобу
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image zoom modal */}
      {imageZoomed && hasPhotos && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.95)" }}
          onClick={() => setImageZoomed(false)}>
          <button onClick={() => setImageZoomed(false)}
            className="absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "#FFFFFF" }}>
            <X size={20} />
          </button>
          <img src={listing.photos[currentImageIndex]} alt={listing.title}
            className="max-w-full max-h-full object-contain"
            onClick={e => e.stopPropagation()} />
          {listing.photos.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); prevImage(); }}
                className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "#FFFFFF" }}>
                <ChevronLeft size={24} />
              </button>
              <button onClick={(e) => { e.stopPropagation(); nextImage(); }}
                className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "#FFFFFF" }}>
                <ChevronRight size={24} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}