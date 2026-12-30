import { useState } from "react";
import { Bell, CheckCheck, MessageCircle, CheckCircle, XCircle, Info, HeadphonesIcon, Ban, Clock, Trash2, RefreshCw, Flag, ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { AppProps } from "../types";
import { db } from "../../services/firebase";
import { doc, deleteDoc } from "firebase/firestore";

const ITEMS_PER_PAGE = 10;

const iconFor = (type: string) => {
  if (type === "chat") return <Ban size={16} style={{ color: "#c0392b" }} />;
  if (type === "support") return <HeadphonesIcon size={16} style={{ color: "#164884" }} />;
  if (type === "listing_pending") return <Clock size={16} style={{ color: "#164884" }} />;
  if (type === "listing_approved") return <CheckCircle size={16} style={{ color: "#4caf50" }} />;
  if (type === "listing_rejected") return <XCircle size={16} style={{ color: "#c0392b" }} />;
  if (type === "listing_deleted") return <Trash2 size={16} style={{ color: "#c0392b" }} />;
  if (type === "listing_updated") return <RefreshCw size={16} style={{ color: "#164884" }} />;
  if (type === "report") return <Flag size={16} style={{ color: "#164884" }} />;
  if (type === "review") return <Star size={16} style={{ color: "#164884" }} />;
  if (type === "message") return <MessageCircle size={16} style={{ color: "#164884" }} />;
  if (type === "wishlist") return <Star size={16} style={{ color: "#164884" }} />;
  return <Info size={16} style={{ color: "#475569" }} />;
};

export default function NotificationsPage({ notifications, onMarkNotificationsRead, currentUser }: AppProps) {
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  const totalItems = notifications.length;
  const totalPages = Math.min(20, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const paginatedNotifications = notifications.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Функция удаления одного уведомления
  const handleDeleteNotification = async (notificationId: string) => {
    if (!currentUser) return;
    
    if (!window.confirm("Удалить это уведомление?")) return;
    
    try {
      setDeletingId(notificationId);
      const notifRef = doc(db, "notifications", notificationId);
      await deleteDoc(notifRef);
      console.log("✅ Уведомление удалено");
    } catch (error) {
      console.error("❌ Ошибка удаления уведомления:", error);
      alert("Не удалось удалить уведомление");
    } finally {
      setDeletingId(null);
    }
  };

  // Функция удаления всех уведомлений пользователя
  const handleDeleteAllNotifications = async () => {
    if (!currentUser) return;
    
    const unreadCount = notifications.filter(n => !n.read).length;
    const confirmMessage = notifications.length === 0 
      ? "У вас нет уведомлений для удаления"
      : `Удалить все ${notifications.length} уведомлений${unreadCount > 0 ? ` (${unreadCount} непрочитанных)` : ''}? Это действие необратимо.`;
    
    if (!window.confirm(confirmMessage)) return;
    
    try {
      const deletePromises = notifications.map(n => deleteDoc(doc(db, "notifications", n.id)));
      await Promise.all(deletePromises);
      console.log("✅ Все уведомления удалены");
    } catch (error) {
      console.error("❌ Ошибка удаления уведомлений:", error);
      alert("Не удалось удалить уведомления");
    }
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    
    let startPage = Math.max(1, page - 2);
    let endPage = Math.min(totalPages, startPage + 4);
    if (endPage - startPage < 4) {
      startPage = Math.max(1, endPage - 4);
    }
    
    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return (
      <div className="flex justify-center items-center gap-2 mt-8">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="p-2 rounded-xl border border-border disabled:opacity-40"
          style={{ color: "#0F172A", backgroundColor: "#FFFFFF" }}
        >
          <ChevronLeft size={18} />
        </button>
        
        <div className="flex gap-1">
          {pages.map(pageNum => (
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
          ))}
        </div>
        
        <button
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="p-2 rounded-xl border border-border disabled:opacity-40"
          style={{ color: "#0F172A", backgroundColor: "#FFFFFF" }}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <h2 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1.3rem" }}>
          Уведомления
        </h2>
        <div className="flex gap-2 flex-wrap">
          {notifications.some(n => !n.read) && (
            <button 
              onClick={onMarkNotificationsRead} 
              className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{ backgroundColor: "rgba(108,140,255,0.08)", color: "#164884", fontSize: "0.82rem" }}
            >
              <CheckCheck size={14} /> Прочитать все
            </button>
          )}
          {notifications.length > 0 && (
            <button 
              onClick={handleDeleteAllNotifications} 
              className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{ backgroundColor: "rgba(192,57,43,0.08)", color: "#c0392b", fontSize: "0.82rem" }}
            >
              <Trash2 size={14} /> Удалить все
            </button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5" style={{ backgroundColor: "rgba(108,140,255,0.08)" }}>
            <Bell size={36} style={{ color: "#6B7283" }} />
          </div>
          <h3 style={{ color: "#0F172A", marginBottom: 8 }}>Нет уведомлений</h3>
          <p style={{ fontSize: "0.85rem", color: "#475569", lineHeight: 1.7 }}>
            Здесь будут появляться уведомления о статусе ваших объявлений и ответах поддержки.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {paginatedNotifications.map(n => (
              <div 
                key={n.id} 
                className="flex items-start gap-4 p-4 rounded-2xl border border-border transition-all group"
                style={{ 
                  backgroundColor: n.read ? "#FFFFFF" : "rgba(108,140,255,0.05)", 
                  borderColor: n.read ? "#E2E8F0" : "rgba(108,140,255,0.2)" 
                }}
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(108,140,255,0.1)" }}>
                  {iconFor(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p style={{ fontSize: "0.85rem", color: "#0F172A", lineHeight: 1.5 }}>{n.text}</p>
                  <p style={{ fontSize: "0.72rem", color: "#6B7283", marginTop: 4 }}>
                    {new Date(n.createdAt).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#3D63F5" }} />
                  )}
                  <button
                    onClick={() => handleDeleteNotification(n.id)}
                    disabled={deletingId === n.id}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-red-100"
                    style={{ color: "#c0392b" }}
                    title="Удалить уведомление"
                  >
                    {deletingId === n.id ? (
                      <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#c0392b" }} />
                    ) : (
                      <Trash2 size={14} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
          {renderPagination()}
          
          <div className="text-center mt-4" style={{ fontSize: "0.7rem", color: "#6B7283" }}>
            Показано {Math.min(ITEMS_PER_PAGE, paginatedNotifications.length)} из {totalItems} уведомлений
          </div>
        </>
      )}
    </div>
  );
}