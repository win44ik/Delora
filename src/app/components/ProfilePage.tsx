import { Portfolio } from "./Freelance";
import { useState, useRef, useEffect } from "react";
import {
  MapPin, Phone, Camera, Calendar, Check, Edit, Trash2, RefreshCw, FileText, Plus, Star,
} from "lucide-react";
import { categoryImage } from "../categoryImages";
import type { AppProps, AppListing } from "../types";

const compressImage = (file: File, maxWidth = 300, quality = 0.7): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
};

const ShareProfileButton = ({ userId }: { userId: string }) => {
  const [ok, setOk] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(`${window.location.origin}/user/${userId}`);
          setOk(true);
          setTimeout(() => setOk(false), 2000);
        }}
        className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-xl"
        style={{ backgroundColor: "rgba(61,99,245,0.12)", color: "#164884", fontSize: "0.8rem" }}
      >
        Поделиться профилем
      </button>
      {ok && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg text-xs whitespace-nowrap"
          style={{ backgroundColor: "#EEF2F8", color: "#0F172A", border: "1px solid #D8DEE9" }}>
          Ссылка скопирована
        </div>
      )}
    </div>
  );
};

function statusBadge(l: AppListing) {
  if (l.isCompleted) return { text: "Завершено", color: "#64748B", bg: "#F1F5F9" };
  if (l.status === "pending") return { text: "На модерации", color: "#B45309", bg: "#FEF3C7" };
  if (l.status === "rejected") return { text: "Отклонено", color: "#c0392b", bg: "rgba(192,57,43,0.1)" };
  return { text: "Опубликовано", color: "#15803D", bg: "#DCFCE7" };
}

export default function ProfilePage({
  currentUser,
  userListings = [],
  onUpdateUser,
  onNavigate,
  onUpdateListing,
  onDeleteListing,
  onMarkListingAsCompleted,
  reviews = [],
}: AppProps) {
  const [editing, setEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"active" | "completed" | "portfolio">("active");
  const [form, setForm] = useState({
    firstName: currentUser?.firstName || "",
    lastName: currentUser?.lastName || "",
    phone: currentUser?.phone || "",
    bio: currentUser?.bio || "",
  });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (currentUser) {
      setForm({
        firstName: currentUser.firstName || "",
        lastName: currentUser.lastName || "",
        phone: currentUser.phone || "",
        bio: currentUser.bio || "",
      });
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center" style={{ color: "#475569" }}>
        Войдите, чтобы открыть профиль
      </div>
    );
  }

  const activeListings = userListings.filter((l) => !l.isCompleted);
  const completedListings = userListings.filter((l) => l.isCompleted === true);
  const displayed = activeTab === "completed" ? completedListings : activeListings;
  const myReviews = (reviews || []).filter((r: any) => r.targetId === currentUser.id);
  const avgRating = myReviews.length ? (myReviews.reduce((sum: number, r: any) => sum + (Number(r.rating) || 0), 0) / myReviews.length) : 0;

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpdateUser) return;
    try {
      await onUpdateUser({ ...currentUser, avatar: await compressImage(file) });
    } catch {
      alert("Не удалось загрузить фото");
    }
  };

  const handleSave = async () => {
    if (!onUpdateUser) return;
    setIsSaving(true);
    try {
      await onUpdateUser({
        ...currentUser,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        bio: form.bio.trim(),
      });
      setEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleComplete = (listing: AppListing) => {
    if (!window.confirm(`Завершить «${listing.title}»?`)) return;
    if (onMarkListingAsCompleted) onMarkListingAsCompleted(listing.id);
    else onUpdateListing?.(listing.id, { isCompleted: true, completedAt: new Date().toISOString() } as any);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Left profile card */}
        <aside className="rounded-2xl p-5 h-fit" style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}>
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: "#EEF2FF", color: "#3D63F5", fontSize: "1.5rem", fontWeight: 700 }}>
                {currentUser.avatar ? (
                  <img src={currentUser.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  `${(currentUser.firstName || "?")[0]}${(currentUser.lastName || "")[0] || ""}`.toUpperCase()
                )}
              </div>
              <button type="button" onClick={() => fileRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#3D63F5", color: "#fff" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                <Camera size={14} />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>
            <h1 className="mt-3 font-semibold text-lg" style={{ color: "#0F172A" }} data-no-i18n>
              {currentUser.firstName} {currentUser.lastName}
            </h1>
            {currentUser.city && (
              <p className="flex items-center gap-1 text-sm mt-1" style={{ color: "#64748B" }}>
                <MapPin size={12} /> {currentUser.city}
              </p>
            )}
            {currentUser.createdAt && (
              <p className="flex items-center gap-1 text-xs mt-1" style={{ color: "#94A3B8" }}>
                <Calendar size={11} /> На Delora с {new Date(currentUser.createdAt).toLocaleDateString("ru-RU")}
              </p>
            )}
          </div>

          {editing ? (
            <div className="mt-4 space-y-2 text-left">
              {(["firstName", "lastName", "phone"] as const).map((k) => (
                <input key={k} className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ borderColor: "#D8DEE9", color: "#0F172A" }}
                  value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  placeholder={k === "firstName" ? "Имя" : k === "lastName" ? "Фамилия" : "Телефон"} />
              ))}
              <textarea className="w-full px-3 py-2 rounded-xl border text-sm" rows={3}
                style={{ borderColor: "#D8DEE9", color: "#0F172A" }}
                value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="О себе" />
              <div className="flex gap-2">
                <button type="button" onClick={handleSave} disabled={isSaving}
                  className="flex-1 py-2 rounded-xl text-sm font-medium" style={{ backgroundColor: "#3D63F5", color: "#fff" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                  {isSaving ? "…" : "Сохранить"}
                </button>
                <button type="button" onClick={() => setEditing(false)}
                  className="flex-1 py-2 rounded-xl text-sm border" style={{ borderColor: "#D8DEE9", color: "#0F172A" }}>
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <>
              {currentUser.bio && <p className="mt-3 text-sm text-left" style={{ color: "#475569", lineHeight: 1.5 }} data-no-i18n>{currentUser.bio}</p>}
              {currentUser.phone && (
                <p className="mt-2 flex items-center gap-1 text-sm" style={{ color: "#64748B" }}>
                  <Phone size={12} /> {currentUser.phone}
                </p>
              )}
              <button type="button" onClick={() => setEditing(true)}
                className="mt-4 w-full py-2.5 rounded-xl font-medium"
                style={{ backgroundColor: "#3D63F5", color: "#fff", fontSize: "0.85rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                Редактировать профиль
              </button>
            </>
          )}

          <div className="mt-5 pt-4 border-t space-y-2" style={{ borderColor: "#E2E8F0" }}>
            {[
              { label: "Всего", value: userListings.length },
              { label: "Активных", value: activeListings.length },
              { label: "Завершённых", value: completedListings.length },
              { label: "На модерации", value: userListings.filter((l) => l.status === "pending" && !l.isCompleted).length },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between">
                <span style={{ fontSize: "0.78rem", color: "#64748B" }}>{label}</span>
                <span className="font-semibold text-sm" style={{ color: value > 0 ? "#3D63F5" : "#0F172A" }}>{value}</span>
              </div>
            ))}
          </div>
          <ShareProfileButton userId={currentUser.id} />

          {/* Reviews block */}
          <div className="mt-5 pt-4 border-t" style={{ borderColor: "#E2E8F0" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0F172A" }}>Отзывы</h3>
              {myReviews.length > 0 && (
                <div className="flex items-center gap-1" style={{ color: "#F59E0B", fontSize: "0.8rem", fontWeight: 600 }}>
                  <Star size={13} fill="#F59E0B" color="#F59E0B" />
                  <span style={{ color: "#0F172A" }}>{avgRating.toFixed(1)}</span>
                  <span style={{ color: "#94A3B8", fontWeight: 400 }}>({myReviews.length})</span>
                </div>
              )}
            </div>
            {myReviews.length === 0 ? (
              <p style={{ fontSize: "0.78rem", color: "#94A3B8", lineHeight: 1.5 }}>
                Пока отзывов нет. Они появятся здесь после завершения сделок.
              </p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {myReviews.slice(0, 8).map((r: any) => (
                  <div key={r.id} className="rounded-xl p-3" style={{ backgroundColor: "#F8FAFC", border: "1px solid #EEF2F7" }}>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span style={{ fontSize: "0.76rem", fontWeight: 600, color: "#0F172A" }} data-no-i18n>{r.reviewerName || "Пользователь"}</span>
                      <div className="flex items-center gap-0.5">
                        {[1,2,3,4,5].map((n) => (
                          <Star key={n} size={11} fill={n <= (Number(r.rating) || 0) ? "#F59E0B" : "none"} color={n <= (Number(r.rating) || 0) ? "#F59E0B" : "#CBD5E1"} />
                        ))}
                      </div>
                    </div>
                    {r.comment && (
                      <p style={{ fontSize: "0.75rem", color: "#475569", lineHeight: 1.55, whiteSpace: "pre-wrap", wordBreak: "break-word" }} data-no-i18n>{r.comment}</p>
                    )}
                    <p style={{ fontSize: "0.65rem", color: "#94A3B8", marginTop: 6 }}>
                      {r.createdAt ? new Date(r.createdAt).toLocaleDateString("ru-RU") : ""}
                    </p>
                  </div>
                ))}
                {myReviews.length > 8 && (
                  <p style={{ fontSize: "0.72rem", color: "#64748B", textAlign: "center" }}>Показаны последние 8 из {myReviews.length}</p>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Right: tabs + list */}
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="flex p-1 rounded-full flex-1 min-w-[240px]" style={{ backgroundColor: "#F1F5F9" }}>
              <button type="button" onClick={() => setActiveTab("active")}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-medium transition-colors"
                style={{
                  backgroundColor: activeTab === "active" ? "#3D63F5" : "transparent",
                  color: activeTab === "active" ? "#FFFFFF" : "#64748B",
                  backgroundImage: (activeTab === "active") ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                }}>
                <FileText size={14} /> Активные ({activeListings.length})
              </button>
              <button type="button" onClick={() => setActiveTab("completed")}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-medium transition-colors"
                style={{
                  backgroundColor: activeTab === "completed" ? "#3D63F5" : "transparent",
                  color: activeTab === "completed" ? "#FFFFFF" : "#64748B",
                  backgroundImage: (activeTab === "completed") ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                }}>
                <Check size={14} /> Завершённые ({completedListings.length})
              </button>
              <button type="button" onClick={() => setActiveTab("portfolio")}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-medium transition-colors"
                style={{
                  backgroundColor: activeTab === "portfolio" ? "#3D63F5" : "transparent",
                  color: activeTab === "portfolio" ? "#FFFFFF" : "#64748B",
                  backgroundImage: (activeTab === "portfolio") ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
                }}>
                Портфолио
              </button>
            </div>
            <button type="button" onClick={() => onNavigate?.("create")}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold shrink-0"
              style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
              <Plus size={16} /> Разместить
            </button>
          </div>

          {activeTab === "portfolio" ? (
            <Portfolio userId={currentUser.id} own onNavigate={onNavigate} />
          ) : displayed.length === 0 ? (
            <div className="rounded-2xl p-10 text-center" style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}>
              <FileText size={36} style={{ color: "#94A3B8", margin: "0 auto 12px" }} />
              <h3 style={{ color: "#0F172A", fontWeight: 600 }}>
                {activeTab === "active" ? "Нет активных заказов и услуг" : "Нет завершённых"}
              </h3>
              <p className="mt-2 text-sm" style={{ color: "#64748B" }}>
                {activeTab === "active" ? "Нажмите «Разместить», чтобы создать публикацию." : "Завершённые появятся после закрытия сделки."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayed.map((listing) => {
                const st = statusBadge(listing);
                const cover = listing.photos?.[0];
                return (
                  <article
                    key={listing.id}
                    className="rounded-2xl p-4 flex gap-4 items-stretch"
                    style={{ backgroundColor: "#FFFFFF", border: "1px solid #E8EEF7", boxShadow: "0 2px 12px rgba(22,72,132,0.04)" }}
                  >
                    {/* thumb */}
                    <div
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 flex items-center justify-center cursor-pointer"
                      style={{ backgroundColor: "#F1F5F9" }}
                      onClick={() => onNavigate?.("listing-detail", { listingId: listing.id })}
                    >
                      {cover ? (
                        <img src={cover} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <img src={categoryImage(listing.category)} alt="" className="w-14 h-14 object-contain" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className="min-w-0 cursor-pointer"
                          onClick={() => onNavigate?.("listing-detail", { listingId: listing.id })}
                        >
                          <h3 className="font-semibold text-[0.95rem] truncate" style={{ color: "#0F172A" }} data-no-i18n>
                            {listing.title}
                          </h3>
                          <p className="text-sm mt-0.5 line-clamp-1" style={{ color: "#64748B" }} data-no-i18n>
                            {listing.description || "—"}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap"
                          style={{ backgroundColor: st.bg, color: st.color }}>
                          {st.text}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs" style={{ color: "#94A3B8" }}>
                        <span className="px-2 py-0.5 rounded-md" style={{ backgroundColor: "#F1F5F9", color: "#475569" }}>
                          {listing.category || "Без категории"}
                          {listing.subcategory
                            ? ` · ${String(listing.subcategory).includes("::")
                                ? String(listing.subcategory).split("::").pop()
                                : listing.subcategory}`
                            : ""}
                        </span>
                        {listing.kind && (
                          <span style={{ color: "#64748B" }}>
                            {listing.kind === "service" ? "Услуга" : "Заказ"}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar size={11} />
                          {new Date(listing.createdAt).toLocaleDateString("ru-RU")}
                        </span>
                        {(listing.price || listing.byAgreement) && (
                          <span className="font-semibold" style={{ color: "#0F172A" }}>
                            {listing.byAgreement ? "Договорная" : `${listing.price} BYN`}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 mt-auto pt-3">
                        {!listing.isCompleted ? (
                          <>
                            <button type="button"
                              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                              style={{ backgroundColor: "#EEF2FF", color: "#4338CA" }}
                              onClick={() => onNavigate?.("create", { listingId: listing.id })}>
                              <Edit size={12} /> Редактировать
                            </button>
                            <button type="button"
                              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                              style={{ backgroundColor: "rgba(192,57,43,0.08)", color: "#c0392b" }}
                              onClick={() => {
                                if (window.confirm("Удалить публикацию?")) onDeleteListing?.(listing.id);
                              }}>
                              <Trash2 size={12} /> Удалить
                            </button>
                            {listing.status === "approved" && (
                              <button type="button"
                                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                                style={{ backgroundColor: "#DCFCE7", color: "#15803D" }}
                                onClick={() => handleComplete(listing)}>
                                <Check size={12} /> Завершить
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            <button type="button"
                              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                              style={{ backgroundColor: "#DCFCE7", color: "#15803D" }}
                              onClick={() => onUpdateListing?.(listing.id, { isCompleted: false } as any)}>
                              <RefreshCw size={12} /> Восстановить
                            </button>
                            <button type="button"
                              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                              style={{ backgroundColor: "rgba(192,57,43,0.08)", color: "#c0392b" }}
                              onClick={() => {
                                if (window.confirm("Удалить навсегда?")) onDeleteListing?.(listing.id);
                              }}>
                              <Trash2 size={12} /> Удалить
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
