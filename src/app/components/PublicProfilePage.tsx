import { Portfolio } from "./Freelance";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Calendar, Package, RefreshCw, Heart, MessageCircle, User, Trash2, Star, Check, Shield, AlertTriangle, Ban } from "lucide-react";
import { categoryImage } from "../categoryImages";
import type { AppProps, AppListing, Review } from "../types";

export default function PublicProfilePage({
  selectedUserId, users, listings, favorites, currentUser, reviews = [],
  onNavigate, onToggleFavorite, onStartChat, requireAuth, isAdmin, onDeleteListing, onAddReview, onDeleteReview,
  onBlockUserFromProfile, onUnblockUserFromProfile, onReportUserFromProfile
}: AppProps) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [blockReason, setBlockReason] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [isBlockedByMe, setIsBlockedByMe] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");

  const { userId: paramUserId } = useParams<{ userId: string }>();
  const actualUserId = paramUserId || selectedUserId;
  
  const user = users.find(u => u.id === actualUserId);
  
  useEffect(() => {
    if (currentUser && user) {
      const blocked = currentUser.blockedUsers?.some(b => b.userId === user.id) || false;
      setIsBlockedByMe(blocked);
    }
  }, [currentUser, user]);
  
  const activeListings = user ? listings.filter(l => l.userId === user.id && l.status === "approved" && !l.isCompleted) : [];
  const completedListings = user ? listings.filter(l => l.userId === user.id && l.isCompleted === true) : [];
  const displayedListings = activeTab === "active" ? activeListings : completedListings;
  
  const userReviews = reviews.filter(r => r.targetId === actualUserId);
  const avgRating = userReviews.length > 0 
    ? (userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length).toFixed(1)
    : null;

  const hasReviewed = currentUser ? reviews.some(r => r.reviewerId === currentUser.id && r.targetId === actualUserId) : false;

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="text-center py-16">
          <h2 style={{ fontSize: "1.2rem", color: "#0F172A", marginBottom: 8 }}>Пользователь не найден</h2>
          <button onClick={() => onNavigate("home")} className="px-4 py-2 rounded-xl mt-4"
            style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.86rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
            Вернуться на главную
          </button>
        </div>
      </div>
    );
  }

  const isBlockedByOwner = currentUser ? user.blockedUsers?.some(b => b.userId === currentUser.id) || false : false;
  const isRestricted = isBlockedByOwner;
  const isOwnProfile = currentUser?.id === user.id;

  const handleStartChat = () => {
    if (!currentUser) {
      if (requireAuth) {
        requireAuth(() => onStartChat(user.id, `${user.firstName} ${user.lastName}`.trim(), "Общение с пользователем"));
      }
      return;
    }
    onStartChat(user.id, `${user.firstName} ${user.lastName}`.trim(), "Общение с пользователем");
  };

  const askAuth = () => {
    if (requireAuth) requireAuth(() => {});
    else onNavigate("auth");
  };

  const handleSubmitReview = async () => {
    if (!currentUser) { askAuth(); return; }
    if (rating === 0) {
      alert("Пожалуйста, поставьте оценку");
      return;
    }
    if (onAddReview) {
      const ok = await onAddReview(user.id, rating, comment);
      if (ok === false) return;
    }
    setShowReviewForm(false);
    setRating(0);
    setComment("");
  };

  const handleBlock = async () => {
    if (!currentUser) { askAuth(); return; }
    if (!user || !blockReason.trim()) return;
    if (window.confirm(`Заблокировать пользователя ${user.firstName} ${user.lastName}?`)) {
      await onBlockUserFromProfile?.(user.id, blockReason);
      setIsBlockedByMe(true);
      setShowBlockModal(false);
      setBlockReason("");
    }
  };

  const handleUnblock = async () => {
    if (!currentUser) { askAuth(); return; }
    if (!user) return;
    if (window.confirm(`Разблокировать пользователя ${user.firstName} ${user.lastName}?`)) {
      await onUnblockUserFromProfile?.(user.id);
      setIsBlockedByMe(false);
    }
  };

  const handleReport = async () => {
    if (!currentUser) { askAuth(); return; }
    if (!user || !reportReason.trim()) return;
    await onReportUserFromProfile?.(user.id, reportReason, reportDetails);
    setShowReportModal(false);
    setReportReason("");
    setReportDetails("");
    alert("Жалоба отправлена. Спасибо за помощь!");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <button onClick={() => window.history.length > 1 ? window.history.back() : onNavigate("home")}
        className="flex items-center gap-2 mb-6 px-3 py-2 rounded-xl transition-all hover:bg-opacity-80"
        style={{ backgroundColor: "rgba(108,140,255,0.1)", color: "#164884", fontSize: "0.86rem" }}>
        <ArrowLeft size={16} /> Назад
      </button>

      <div className="rounded-2xl p-6 border border-border mb-6" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="flex flex-col md:flex-row gap-6">
          <div className="shrink-0">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-24 h-24 rounded-full object-cover" />
            ) : (
              <div className="w-24 h-24 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "2rem", fontWeight: 600 }}>
                {`${user.firstName} ${user.lastName}`.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "1.8rem", color: "#0F172A", marginBottom: 8 }} data-no-i18n>
                {user.firstName} {user.lastName}
              </h1>
              {avgRating && (
                <div className="flex items-center gap-1 px-3 py-1 rounded-full" style={{ backgroundColor: "rgba(108,140,255,0.1)" }}>
                  <Star size={16} fill="#164884" style={{ color: "#164884" }} />
                  <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#164884" }}>{avgRating}</span>
                  <span style={{ fontSize: "0.7rem", color: "#475569" }}>({userReviews.length})</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-4" style={{ color: "#475569" }}>
              {user.city && (
                <div className="flex items-center gap-1.5">
                  <MapPin size={15} />
                  <span style={{ fontSize: "0.86rem" }}>{user.city}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar size={15} />
                <span style={{ fontSize: "0.86rem" }}>
                  На сайте с {new Date(user.createdAt).toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Package size={15} />
                <span style={{ fontSize: "0.86rem" }}>
                  {activeListings.length} {activeListings.length === 1 ? "активное объявление" : activeListings.length < 5 ? "активных объявления" : "активных объявлений"}
                </span>
              </div>
              {completedListings.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <Check size={15} />
                  <span style={{ fontSize: "0.86rem" }}>
                    {completedListings.length} {completedListings.length === 1 ? "завершённая сделка" : completedListings.length < 5 ? "завершённых сделки" : "завершённых сделок"}
                  </span>
                </div>
              )}
            </div>

            {user.bio && !isRestricted && (
              <p style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.7, marginBottom: 16 }} data-no-i18n>
                {user.bio}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              {!isOwnProfile && !isRestricted && (
                <>
                  <button onClick={handleStartChat}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl"
                    style={{ backgroundColor: "#3D63F5", color: "#FFFFFF", fontSize: "0.88rem" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                    <MessageCircle size={17} /> Написать сообщение
                  </button>
                  
                  {!hasReviewed && (
                    <button onClick={() => currentUser ? setShowReviewForm(true) : askAuth()}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl"
                      style={{ backgroundColor: "#E2E8F0", color: "#0F172A", fontSize: "0.88rem" }}>
                      <Star size={17} /> Оставить отзыв
                    </button>
                  )}

                  {currentUser && (!isBlockedByMe ? (
                    <button onClick={() => setShowBlockModal(true)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl"
                      style={{ backgroundColor: "rgba(192,57,43,0.1)", color: "#c0392b", fontSize: "0.88rem" }}>
                      <Ban size={17} /> Заблокировать
                    </button>
                  ) : (
                    <button onClick={handleUnblock}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl"
                      style={{ backgroundColor: "rgba(39,174,96,0.1)", color: "#27ae60", fontSize: "0.88rem" }}>
                      <Shield size={17} /> Разблокировать
                    </button>
                  ))}

                  <button onClick={() => currentUser ? setShowReportModal(true) : askAuth()}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl"
                    style={{ backgroundColor: "rgba(108,140,255,0.1)", color: "#164884", fontSize: "0.88rem" }}>
                    <AlertTriangle size={17} /> Пожаловаться
                  </button>
                </>
              )}
              
              {isOwnProfile && (
                <button onClick={() => onNavigate("profile")}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl"
                  style={{ backgroundColor: "rgba(108,140,255,0.15)", color: "#164884", fontSize: "0.88rem" }}>
                  <User size={17} /> Редактировать профиль
                </button>
              )}
            </div>

            {isRestricted && (
              <div className="mt-4 p-4 rounded-xl text-center" style={{ backgroundColor: "rgba(192,57,43,0.1)" }}>
                <Ban size={24} style={{ color: "#c0392b", margin: "0 auto 8px" }} />
                <p style={{ color: "#c0392b", fontSize: "0.88rem" }}>
                  Этот пользователь заблокировал вас. Вы не можете просматривать его объявления.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {!isRestricted && (
        <>
          <div className="flex gap-1 mb-4 p-1 rounded-lg" style={{ backgroundColor: "#FFFFFF" }}>
            <button
              onClick={() => setActiveTab("active")}
              className={`flex-1 py-1.5 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "active" ? "text-[#FFFFFF]" : "text-[#475569]"
              }`}
              style={{
                backgroundColor: activeTab === "active" ? "#3D63F5" : "transparent",
                fontWeight: activeTab === "active" ? 500 : 400,
                fontSize: "0.75rem",
                backgroundImage: (activeTab === "active") ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
              }}
            >
              <Package size={12} />
              Активные ({activeListings.length})
            </button>
            <button
              onClick={() => setActiveTab("completed")}
              className={`flex-1 py-1.5 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "completed" ? "text-[#FFFFFF]" : "text-[#475569]"
              }`}
              style={{
                backgroundColor: activeTab === "completed" ? "#3D63F5" : "transparent",
                fontWeight: activeTab === "completed" ? 500 : 400,
                fontSize: "0.75rem",
                backgroundImage: (activeTab === "completed") ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat",
              }}
            >
              <Check size={12} />
              Завершённые ({completedListings.length})
            </button>
          </div>

          {displayedListings.length === 0 ? (
            <div className="rounded-2xl p-12 text-center border border-border" style={{ backgroundColor: "#FFFFFF" }}>
              <Package size={40} style={{ color: "#6B7283", margin: "0 auto 12px" }} />
              <p style={{ fontSize: "0.88rem", color: "#475569" }}>
                {activeTab === "active" 
                  ? "У этого пользователя пока нет активных объявлений" 
                  : "У этого пользователя пока нет завершённых сделок"}
              </p>
            </div>
          ) : (
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))" }}>
              {displayedListings.map(listing => (
                <ListingCard 
                  key={listing.id} 
                  listing={listing}
                  isFavorite={favorites.includes(listing.id)}
                  onToggleFavorite={onToggleFavorite}
                  onNavigate={onNavigate}
                  requireAuth={requireAuth}
                  isAdmin={isAdmin}
                  onDeleteListing={onDeleteListing}
                  isCompleted={activeTab === "completed"}
                />
              ))}
            </div>
          )}
        </>
      )}

      <Portfolio userId={actualUserId} onNavigate={onNavigate} />
      <div className="mt-8">
        <h3 style={{ fontSize: "1.15rem", fontWeight: 600, color: "#0F172A", marginBottom: 16 }}>
          Отзывы ({userReviews.length})
        </h3>
        {userReviews.length === 0 ? (
          <div className="rounded-2xl p-8 text-center border border-border" style={{ backgroundColor: "#FFFFFF" }}>
            <p style={{ fontSize: "0.88rem", color: "#475569" }}>Пока нет отзывов</p>
          </div>
        ) : (
          <div className="space-y-3">
            {userReviews.map((review) => (
              <div key={review.id} className="p-4 rounded-2xl border border-border relative" style={{ backgroundColor: "#FFFFFF" }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={14} fill={s <= review.rating ? "#164884" : "none"} style={{ color: "#164884" }} />
                      ))}
                    </div>
                    <span className="text-sm font-medium text-[#0F172A]" data-no-i18n>{review.reviewerName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#6B7283]">{new Date(review.createdAt).toLocaleDateString()}</span>
                    {(isAdmin || review.reviewerId === currentUser?.id) && onDeleteReview && (
                      <button onClick={() => onDeleteReview(review.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-[#475569]" data-no-i18n>{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {showReviewForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
          <div className="max-w-md w-full rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <h3 className="text-xl font-semibold text-[#0F172A] mb-2">Оставить отзыв</h3>
            <p className="text-sm text-[#475569] mb-4">
              Пользователю: <strong data-no-i18n>{user.firstName} {user.lastName}</strong>
            </p>

            <div className="flex justify-center gap-2 mb-4">
              {[1,2,3,4,5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="focus:outline-none"
                >
                  <Star
                    size={32}
                    fill={(hoverRating || rating) >= star ? "#164884" : "none"}
                    style={{ color: "#164884" }}
                  />
                </button>
              ))}
            </div>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Расскажите о вашем опыте сотрудничества..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-border resize-none mb-4"
              style={{ backgroundColor: "rgba(22,72,132,0.04)", fontSize: "0.85rem" }}
            />

            <div className="flex gap-3">
              <button onClick={() => setShowReviewForm(false)} className="flex-1 py-2.5 rounded-xl border border-border">Отмена</button>
              <button onClick={handleSubmitReview} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                Отправить отзыв
              </button>
            </div>
          </div>
        </div>
      )}

      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
          <div className="max-w-md w-full rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <h3 className="text-xl font-semibold text-[#0F172A] mb-2">Заблокировать пользователя</h3>
            <p className="text-sm text-[#475569] mb-4">
              Вы блокируете: <strong>{user?.firstName} {user?.lastName}</strong>
            </p>
            
            <div className="space-y-2 mb-4">
              <p className="text-sm font-medium text-[#0F172A] mb-2">Причина блокировки:</p>
              {["Спам", "Навязчивые сообщения", "Оскорбления", "Мошенничество", "Нежелательное общение", "Другое"].map(reason => (
                <button
                  key={reason}
                  onClick={() => setBlockReason(reason)}
                  className="w-full text-left px-4 py-2.5 rounded-lg transition-all"
                  style={{
                    backgroundColor: blockReason === reason ? "rgba(192,57,43,0.15)" : "rgba(22,72,132,0.04)",
                    color: blockReason === reason ? "#c0392b" : "#0F172A",
                    border: `1.5px solid ${blockReason === reason ? "#c0392b" : "transparent"}`
                  }}
                >
                  {reason}
                </button>
              ))}
            </div>
            
            <div className="flex gap-3">
              <button onClick={() => setShowBlockModal(false)} className="flex-1 py-2.5 rounded-xl border border-border">
                Отмена
              </button>
              <button onClick={handleBlock} disabled={!blockReason} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: blockReason ? "#c0392b" : "#6B7283", color: "#FFFFFF" }}>
                Заблокировать
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
          <div className="max-w-md w-full rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <h3 className="text-xl font-semibold text-[#0F172A] mb-2">Пожаловаться на пользователя</h3>
            <p className="text-sm text-[#475569] mb-4">
              Вы жалуетесь на: <strong>{user?.firstName} {user?.lastName}</strong>
            </p>
            
            <div className="space-y-2 mb-4">
              <p className="text-sm font-medium text-[#0F172A] mb-2">Причина жалобы:</p>
              {["Спам", "Мошенничество", "Оскорбления", "Угрозы", "Неприемлемый контент", "Нарушение правил", "Другое"].map(reason => (
                <button
                  key={reason}
                  onClick={() => setReportReason(reason)}
                  className="w-full text-left px-4 py-2.5 rounded-lg transition-all"
                  style={{
                    backgroundColor: reportReason === reason ? "rgba(108,140,255,0.15)" : "rgba(22,72,132,0.04)",
                    color: reportReason === reason ? "#164884" : "#0F172A",
                    border: `1.5px solid ${reportReason === reason ? "#164884" : "transparent"}`
                  }}
                >
                  {reason}
                </button>
              ))}
            </div>
            
            <textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Дополнительные комментарии..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-border resize-none mb-4"
              style={{ backgroundColor: "rgba(22,72,132,0.04)", fontSize: "0.85rem" }}
            />
            
            <div className="flex gap-3">
              <button onClick={() => setShowReportModal(false)} className="flex-1 py-2.5 rounded-xl border border-border">
                Отмена
              </button>
              <button onClick={handleReport} disabled={!reportReason} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: reportReason ? "#3D63F5" : "#6B7283", color: "#FFFFFF" , backgroundImage: (reportReason) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                Отправить жалобу
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ListingCard({ listing, isFavorite, onToggleFavorite, onNavigate, requireAuth, isAdmin, onDeleteListing, isCompleted }: {
  listing: AppListing;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onNavigate: (page: any, options?: any) => void;
  requireAuth?: (action: () => void) => void;
  isAdmin?: boolean;
  onDeleteListing?: (id: string) => void;
  isCompleted?: boolean;
}) {
  const hasPhoto = listing.photos?.length > 0;

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (requireAuth) requireAuth(() => onToggleFavorite(listing.id));
    else onToggleFavorite(listing.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (window.confirm(`Удалить «${listing.title}»?\nЭто действие необратимо.`)) {
      onDeleteListing?.(listing.id);
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    onNavigate("listing-detail", { listingId: listing.id });
  };

  const priceLabel = listing.byAgreement
    ? "Договорная"
    : (listing.price || listing.exchange)
      ? `${listing.price || listing.exchange} BYN`
      : "—";

  return (
    <div
      className="rounded-2xl overflow-hidden border border-border transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer group"
      style={{ backgroundColor: "#FFFFFF" }}
      onClick={handleCardClick}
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

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className="px-2.5 py-1 rounded-lg"
            style={{ fontSize: "0.7rem", backgroundColor: "#3D63F5", color: "#FFFFFF", fontWeight: 500 }}
          >
            {listing.kind === "order" ? "Заказ" : "Услуга"}
          </span>
          {isCompleted && (
            <span className="px-2.5 py-1 rounded-lg" style={{ fontSize: "0.7rem", backgroundColor: "#2e7d32", color: "#FFFFFF", fontWeight: 500 }}>
              Завершено
            </span>
          )}
        </div>

        {isAdmin && onDeleteListing && (
          <button
            type="button"
            onClick={handleDelete}
            className="absolute top-3 right-12 w-8 h-8 rounded-full flex items-center justify-center z-10"
            style={{ backgroundColor: "rgba(192,57,43,0.8)", color: "#FFFFFF" }}
          >
            <Trash2 size={14} />
          </button>
        )}

        <button
          type="button"
          onClick={handleFavorite}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all z-20 shadow-sm"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          <Heart size={14} fill={isFavorite ? "#3D63F5" : "none"} style={{ color: "#3D63F5" }} />
        </button>

        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4 pointer-events-none">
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
          <div className="text-lg font-bold" style={{ color: "#0F172A" }}>{priceLabel}</div>
          <div className="text-xs text-muted-foreground">
            {listing.days ? `Срок: ${listing.days} дн.` : new Date(listing.createdAt).toLocaleDateString("ru-RU")}
          </div>
        </div>
        <div className="mt-2 text-xs text-muted-foreground truncate" data-no-i18n>{listing.userName}</div>
      </div>
    </div>
  );
}
