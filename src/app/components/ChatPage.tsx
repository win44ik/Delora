import { useState, useRef, useEffect } from "react";
import { Send, Image as ImageIcon, MessageCircle, AlertTriangle, Ban, X, MapPin, Package, RefreshCw, Trash2, Shield, ArrowLeft, ArrowDown } from "lucide-react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../services/firebase";
import type { AppProps, AppChat, AppMessage } from "../types";
import { useNavigate } from "react-router-dom";

const compressImage = (file: File, maxWidth = 800, quality = 0.6): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
};

export default function ChatPage({ 
  currentUser, 
  users, 
  chats, 
  listings, 
  onSendMessage, 
  onBlockChat, 
  onUnblockChat, 
  onDeleteChat, 
  onAddNotification, 
  onAddReport, 
  onNavigate, 
  onStartChat,
  selectedChatId: propSelectedChatId,
  navigateToChat
}: AppProps) {
  const navigate = useNavigate();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(propSelectedChatId || null);
  const [input, setInput] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportComment, setReportComment] = useState("");
  const [reportSent, setReportSent] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockReason, setBlockReason] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUnblockModal, setShowUnblockModal] = useState(false);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
  const [showChatList, setShowChatList] = useState(true);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (propSelectedChatId) {
      setSelectedChatId(propSelectedChatId);
      if (isMobileView) setShowChatList(false);
    }
  }, [propSelectedChatId, isMobileView]);

  // ========== ФУНКЦИИ ДЛЯ ПОЛУЧЕНИЯ ДАННЫХ СОБЕСЕДНИКА ==========
  const getOtherParticipantId = (chat: AppChat) => {
    if (!currentUser) return chat.participantId;
    return chat.participants?.find(id => id !== currentUser.id) || chat.participantId;
  };

  const getOtherParticipantName = (chat: AppChat) => {
    if (!currentUser) return chat.participantName;
    const otherId = getOtherParticipantId(chat);
    if (otherId === "support") return "Служба поддержки";
    if (users && users.length > 0) {
      const otherUser = users.find(u => u.id === otherId);
      if (otherUser) {
        return `${otherUser.firstName} ${otherUser.lastName}`.trim();
      }
    }
    return chat.participantName;
  };

  const getOtherParticipantAvatar = (chat: AppChat) => {
    if (!currentUser) return chat.participantAvatar || null;
    const otherId = getOtherParticipantId(chat);
    if (otherId === "support") return null;
    if (users && users.length > 0) {
      const otherUser = users.find(u => u.id === otherId);
      if (otherUser && otherUser.avatar) {
        return otherUser.avatar;
      }
    }
    return chat.participantAvatar || null;
  };

  const getOtherParticipantInitials = (chat: AppChat) => {
    if (!currentUser) return chat.participantInitials;
    const otherId = getOtherParticipantId(chat);
    if (otherId === "support") return "СП";
    if (users && users.length > 0) {
      const otherUser = users.find(u => u.id === otherId);
      if (otherUser) {
        const name = `${otherUser.firstName} ${otherUser.lastName}`.trim();
        return name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
      }
    }
    return chat.participantInitials;
  };

  const selectedChat = chats.find(c => c.id === selectedChatId) ?? null;
  const otherParticipantName = selectedChat ? getOtherParticipantName(selectedChat) : "";
  const otherParticipantAvatar = selectedChat ? getOtherParticipantAvatar(selectedChat) : null;
  const otherParticipantInitials = selectedChat ? getOtherParticipantInitials(selectedChat) : "";
  const canDelete = selectedChat?.participantId !== "support";

  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [selectedChatId, selectedChat?.messages]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
      setShowScrollButton(!isNearBottom && container.scrollHeight > container.clientHeight);
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 150);
  };

  const markChatRead = (chatId: string) => {
    if (!currentUser?.id) return;
    updateDoc(doc(db, "chats", chatId), {
      [`unreadBy.${currentUser.id}`]: 0,
    }).catch(() => {});
  };

  useEffect(() => {
    if (!selectedChat || !currentUser) return;
    const unread = selectedChat.unreadBy && typeof selectedChat.unreadBy[currentUser.id] === "number"
      ? selectedChat.unreadBy[currentUser.id]
      : (selectedChat.unreadCount || 0);
    if (unread > 0) markChatRead(selectedChat.id);
  }, [selectedChat?.id, selectedChat?.messages?.length, currentUser?.id]);

  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    if (navigateToChat) {
      navigateToChat(chatId);
    } else {
      navigate(`/chat?chatId=${chatId}`);
    }
    if (isMobileView) setShowChatList(false);
    markChatRead(chatId);
    setTimeout(() => scrollToBottom(), 200);
  };

  const handleBackToList = () => {
    setShowChatList(true);
    navigate("/chat");
  };

  const handleSend = async () => {
    if (!input.trim() || !selectedChat || selectedChat.blocked) return;
    const text = input.trim();
    const ok = await onSendMessage(selectedChat.id, text);
    if (ok !== false) setInput("");
    setTimeout(() => scrollToBottom(), 100);
  };

  const handleImageSend = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedChat || selectedChat.blocked) return;

    try {
      const compressedImage = await compressImage(file);
      await onSendMessage(selectedChat.id, "", compressedImage);
      setTimeout(() => scrollToBottom(), 100);
    } catch (error) {
      console.error("Ошибка сжатия фото:", error);
      alert("Не удалось отправить фото. Попробуйте ещё раз.");
    }

    e.target.value = "";
  };

  const openImage = (url: string) => setZoomedImage(url);
  const manualScrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  };

  const handleReport = async () => {
    if (!reportReason.trim() || !selectedChat || !onAddReport || !currentUser) return;
    try {
      await onAddReport({
        reportType: "chat",
        targetId: selectedChat.id,
        targetTitle: `Чат с ${otherParticipantName}`,
        reporterId: currentUser.id,
        reporterName: `${currentUser.firstName} ${currentUser.lastName}`.trim(),
        reason: reportReason,
        comment: reportComment,
      });
      setReportSent(true);
      setTimeout(() => {
        setShowReport(false);
        setReportSent(false);
        setReportReason("");
        setReportComment("");
      }, 2000);
    } catch {
      /* ошибка уже показана в onAddReport */
    }
  };

  const handleBlock = () => {
    if (!selectedChatId || !blockReason.trim() || !onBlockChat) return;
    onBlockChat(selectedChatId, blockReason);
    setShowBlockModal(false);
    setBlockReason("");
  };

  const handleUnblock = () => {
    if (!selectedChatId || !onUnblockChat) return;
    onUnblockChat(selectedChatId);
    setShowUnblockModal(false);
  };

  const handleDelete = () => {
    if (!selectedChatId || !onDeleteChat) return;
    if (!canDelete) {
      alert("Чат с поддержкой нельзя удалить");
      return;
    }
    onDeleteChat(selectedChatId);
    setShowDeleteModal(false);
    const nextChat = chats.filter(c => c.id !== selectedChatId)[0]?.id ?? null;
    setSelectedChatId(nextChat);
    if (nextChat) {
      if (navigateToChat) navigateToChat(nextChat);
      else navigate(`/chat?chatId=${nextChat}`);
    } else {
      navigate("/chat");
    }
    if (isMobileView) setShowChatList(true);
  };

  const goToProfile = () => {
    const otherId = selectedChat?.participants?.find(id => id !== currentUser?.id);
    if (otherId && otherId !== "support") {
      onNavigate("public-profile", { userId: otherId });
    }
  };

  const renderModals = () => (
    <>
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A" }}>Пожаловаться на чат</h3>
              <button onClick={() => setShowReport(false)}><X size={18} style={{ color: "#475569" }} /></button>
            </div>
            {reportSent ? (
              <div className="text-center py-4"><p style={{ color: "#4caf50" }}>✓ Жалоба отправлена. Спасибо!</p></div>
            ) : (
              <>
                <p style={{ fontSize: "0.82rem", color: "#475569", marginBottom: 12 }}>Выберите причину жалобы:</p>
                <div className="space-y-2 mb-4">
                  {["Спам", "Мошенничество", "Оскорбления", "Угрозы", "Неприемлемый контент", "Нарушение правил сайта", "Другое"].map(reason => (
                    <button key={reason} onClick={() => setReportReason(reason)} className="w-full text-left px-4 py-2.5 rounded-lg transition-all"
                      style={{ backgroundColor: reportReason === reason ? "rgba(108,140,255,0.15)" : "rgba(22,72,132,0.04)", color: reportReason === reason ? "#164884" : "#0F172A", fontSize: "0.85rem", border: `1.5px solid ${reportReason === reason ? "#164884" : "transparent"}` }}>
                      {reason}
                    </button>
                  ))}
                </div>
                <textarea value={reportComment} onChange={e => setReportComment(e.target.value)} rows={3} placeholder="Дополнительные комментарии..." className="w-full px-4 py-3 rounded-lg border border-border resize-none mb-4" style={{ backgroundColor: "rgba(22,72,132,0.04)", fontSize: "0.85rem" }} />
                <button onClick={handleReport} disabled={!reportReason} className="w-full py-2.5 rounded-xl" style={{ backgroundColor: reportReason ? "#3D63F5" : "#6B7283", color: "#FFFFFF", cursor: reportReason ? "pointer" : "not-allowed" , backgroundImage: (reportReason) ? "var(--btn-bg)" : "none", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>Отправить жалобу</button>
              </>
            )}
          </div>
        </div>
      )}

      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <div className="flex justify-between items-center mb-4"><h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A" }}>Заблокировать пользователя</h3><button onClick={() => setShowBlockModal(false)}><X size={18} style={{ color: "#475569" }} /></button></div>
            <p style={{ fontSize: "0.85rem", color: "#475569", marginBottom: 12 }}>Почему вы хотите заблокировать этого пользователя?</p>
            <div className="space-y-2 mb-4">
              {["Спам", "Навязчивые сообщения", "Оскорбления", "Мошенничество", "Нежелательное общение", "Другое"].map(reason => (
                <button key={reason} onClick={() => setBlockReason(reason)} className="w-full text-left px-4 py-2.5 rounded-lg" style={{ backgroundColor: blockReason === reason ? "rgba(192,57,43,0.15)" : "rgba(22,72,132,0.04)", color: blockReason === reason ? "#c0392b" : "#0F172A", border: `1.5px solid ${blockReason === reason ? "#c0392b" : "transparent"}` }}>{reason}</button>
              ))}
            </div>
            <p style={{ fontSize: "0.78rem", color: "#95a5a6", marginBottom: 16 }}>После блокировки диалог останется в списке чатов, но отправка сообщений станет недоступной.</p>
            <div className="flex gap-3"><button onClick={() => setShowBlockModal(false)} className="flex-1 py-2.5 rounded-xl border" style={{ color: "#0F172A" }}>Отмена</button><button onClick={handleBlock} disabled={!blockReason} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: blockReason ? "#c0392b" : "#6B7283", color: "#FFFFFF" }}>Заблокировать</button></div>
          </div>
        </div>
      )}

      {showUnblockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <div className="flex justify-between items-center mb-4"><h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A" }}>Разблокировать пользователя?</h3><button onClick={() => setShowUnblockModal(false)}><X size={18} style={{ color: "#475569" }} /></button></div>
            <p style={{ fontSize: "0.85rem", color: "#475569", marginBottom: 16 }}>После разблокировки ограничения будут сняты, и переписка продолжится в обычном режиме.</p>
            <div className="flex gap-3"><button onClick={() => setShowUnblockModal(false)} className="flex-1 py-2.5 rounded-xl border" style={{ color: "#0F172A" }}>Отмена</button><button onClick={handleUnblock} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#27ae60", color: "#FFFFFF" }}>Разблокировать</button></div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: "#FFFFFF" }}>
            <div className="flex justify-between items-center mb-4"><h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A" }}>Удалить чат?</h3><button onClick={() => setShowDeleteModal(false)}><X size={18} style={{ color: "#475569" }} /></button></div>
            <p style={{ fontSize: "0.85rem", color: "#475569", marginBottom: 16 }}>Чат исчезнет из вашего списка диалогов.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-2.5 rounded-xl border" style={{ color: "#0F172A" }}>Отмена</button>
              {canDelete && (
                <button onClick={handleDelete} className="flex-1 py-2.5 rounded-xl" style={{ backgroundColor: "#c0392b", color: "#FFFFFF" }}>Удалить</button>
              )}
            </div>
          </div>
        </div>
      )}

      {zoomedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.95)" }} onClick={() => setZoomedImage(null)}>
          <button onClick={() => setZoomedImage(null)} className="absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "#FFFFFF" }}>
            <X size={20} />
          </button>
          <img src={zoomedImage} alt="Просмотр" className="max-w-full max-h-full object-contain" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </>
  );

  // ОТРИСОВКА КОМПОНЕНТА

  // Функция для рендера аватара (единая для всех мест)
  const renderAvatar = (chat: AppChat, size: string = "w-9 h-9", textSize: string = "0.7rem") => {
    const avatar = getOtherParticipantAvatar(chat);
    const initials = getOtherParticipantInitials(chat);
    const name = getOtherParticipantName(chat);
    
    return (
      <div className={`${size} rounded-full flex items-center justify-center shrink-0 overflow-hidden`} style={{ backgroundColor: "#3D63F5", fontSize: textSize, color: "#FFFFFF", fontWeight: 700 }}>
        {avatar ? (
          <img src={avatar} alt={name} className="w-full h-full object-cover" />
        ) : (
          initials
        )}
      </div>
    );
  };

  // Мобильная версия
  if (isMobileView) {
    return (
     <div className="px-2 py-1 flex items-center justify-center" style={{ height: "calc(100vh - 150px)" }}>
  <div className="rounded-2xl overflow-hidden border border-border flex flex-col" style={{ backgroundColor: "#FFFFFF", width: "100%", maxWidth: "500px", height: "500px", maxHeight: "70vh" }}>
          {showChatList ? (
            <div className="flex flex-col h-full">
              <div className="px-4 py-3 border-b border-border shrink-0" style={{ backgroundColor: "#FFFFFF" }}>
                <h3 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1rem" }}>Чаты</h3>
              </div>
              <div className="flex-1 overflow-y-auto">
                {chats.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
                    <MessageCircle size={36} style={{ color: "#6B7283" }} />
                    <p style={{ fontSize: "0.82rem", color: "#475569", lineHeight: 1.6 }}>У вас пока нет чатов. Начните общение через объявление.</p>
                  </div>
                ) : (
                  chats.map(chat => {
                    const otherName = getOtherParticipantName(chat);
                    const lastMessage = chat.messages[chat.messages.length - 1];
                    const unreadMine = chat.unreadBy && typeof chat.unreadBy[currentUser?.id || ""] === "number"
                      ? chat.unreadBy[currentUser?.id || ""]
                      : (chat.unreadCount ?? 0);
                    return (
                      <button key={chat.id} onClick={() => handleSelectChat(chat.id)}
                        className="w-full flex items-start gap-3 px-4 py-3 text-left border-b border-border transition-all"
                        style={{ backgroundColor: selectedChatId === chat.id ? "rgba(108,140,255,0.1)" : "transparent" }}>
                        {renderAvatar(chat, "w-9 h-9", "0.7rem")}
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between items-start">
                            <span className="truncate" style={{ fontSize: "0.84rem", fontWeight: 600, color: "#0F172A" }}>{otherName}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              {chat.blocked && <span style={{ fontSize: "0.6rem", color: "#c0392b", backgroundColor: "rgba(192,57,43,0.1)", borderRadius: 6, padding: "1px 5px" }}>Заблокирован</span>}
                              {unreadMine > 0 && !chat.blocked && (
                                <span className="px-1.5 py-0.5 rounded-full text-xs" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" }}>
                                  {unreadMine > 99 ? "99+" : unreadMine}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="truncate" style={{ fontSize: "0.73rem", color: "#164884" }}>{chat.listingTitle}</p>
                          <p className="truncate" style={{ fontSize: "0.72rem", color: "#475569" }}>
                            {lastMessage?.text || (lastMessage?.imageUrl ? "📷 Фото" : "Нет сообщений")}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            selectedChat && (
              <div className="flex flex-col h-full">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-border shrink-0" style={{ backgroundColor: "#FFFFFF" }}>
                  <button onClick={handleBackToList} className="p-1 rounded-lg" style={{ color: "#164884" }}>
                    <ArrowLeft size={20} />
                  </button>
                  <div 
                    className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer" 
                    onClick={goToProfile}
                  >
                    {renderAvatar(selectedChat, "w-8 h-8", "0.65rem")}
                    <div className="flex-1 min-w-0">
                      <p className="truncate" style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0F172A" }}>{otherParticipantName}</p>
                      <p className="truncate" style={{ fontSize: "0.7rem", color: "#164884" }}>{selectedChat.listingTitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!selectedChat.blocked && selectedChat.participantId !== "support" && (
                      <>
                        <button onClick={() => setShowReport(true)} className="p-2 rounded-lg" style={{ color: "#164884" }}>
                          <AlertTriangle size={16} />
                        </button>
                        <button onClick={() => setShowBlockModal(true)} className="p-2 rounded-lg" style={{ color: "#c0392b" }}>
                          <Ban size={16} />
                        </button>
                      </>
                    )}
                    {canDelete && (
                      <button onClick={() => setShowDeleteModal(true)} className="p-2 rounded-lg" style={{ color: "#475569" }}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>

                <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
                  {selectedChat.messages.map(msg => {
                    const isMine = msg.senderId === currentUser?.id;
                    return (
                      <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                        <div style={{ maxWidth: "80%" }}>
                          {msg.imageUrl && (
                            <img src={msg.imageUrl} alt="" className="rounded-lg mb-1 cursor-pointer max-h-40" onClick={() => openImage(msg.imageUrl!)} />
                          )}
                          {msg.text && (
                            <div className="px-3 py-2 rounded-xl break-words" style={{
                              backgroundColor: isMine ? "#3D63F5" : "#E2E8F0",
                              color: isMine ? "#FFFFFF" : "#0F172A",
                              fontSize: "0.8rem",
                              borderRadius: isMine ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                              wordBreak: "break-word"
                            }} data-no-i18n>
                              {msg.text}
                            </div>
                          )}
                          <p style={{ fontSize: "0.6rem", color: "#6B7283", marginTop: 2, textAlign: isMine ? "right" : "left" }}>{msg.time}</p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                  {showScrollButton && (
                    <button onClick={manualScrollToBottom} className="fixed bottom-20 right-4 p-2 rounded-full shadow-lg z-10" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                      <ArrowDown size={18} />
                    </button>
                  )}
                </div>

                {!selectedChat.blocked ? (
                  <div className="px-3 py-2 border-t border-border shrink-0 flex items-center gap-2" style={{ backgroundColor: "#FFFFFF" }}>
                    <button onClick={() => fileRef.current?.click()} className="p-2 rounded-lg shrink-0" style={{ backgroundColor: "rgba(108,140,255,0.08)", color: "#164884" }}>
                      <ImageIcon size={16} />
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageSend} />
                    <input 
                      value={input} 
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                      placeholder="Сообщение..." 
                      className="flex-1 px-3 py-2 rounded-lg border border-border outline-none text-sm min-w-0"
                      style={{ backgroundColor: "rgba(22,72,132,0.04)", color: "#0F172A" }} 
                    />
                    <button onClick={handleSend} className="p-2 rounded-lg shrink-0" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                      <Send size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="p-3 text-center text-sm shrink-0" style={{ color: "#c0392b", backgroundColor: "rgba(192,57,43,0.05)" }}>
                    Вы не можете писать в этот чат
                  </div>
                )}
              </div>
            )
          )}
        </div>
        {renderModals()}
      </div>
    );
  }

  // Десктопная версия
  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex gap-0 rounded-2xl overflow-hidden border border-border" style={{ height: 580, backgroundColor: "#FFFFFF" }}>
        <div className="w-72 shrink-0 border-r border-border flex flex-col" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="px-4 py-4 border-b border-border">
            <h3 style={{ fontFamily: "'Manrope', sans-serif", color: "#0F172A", fontSize: "1rem" }}>Чаты</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {chats.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
                <MessageCircle size={36} style={{ color: "#6B7283" }} />
                <p style={{ fontSize: "0.82rem", color: "#475569", lineHeight: 1.6 }}>У вас пока нет чатов. Начните общение через объявление.</p>
              </div>
            ) : (
              chats.map(chat => {
                const otherName = getOtherParticipantName(chat);
                const lastMessage = chat.messages[chat.messages.length - 1];
                const unreadMine = chat.unreadBy && typeof chat.unreadBy[currentUser?.id || ""] === "number"
                  ? chat.unreadBy[currentUser?.id || ""]
                  : (chat.unreadCount ?? 0);
                return (
                  <button key={chat.id} onClick={() => handleSelectChat(chat.id)}
                    className="w-full flex items-start gap-3 px-4 py-3 text-left border-b border-border transition-all"
                    style={{ backgroundColor: selectedChatId === chat.id ? "rgba(108,140,255,0.1)" : "transparent" }}>
                    {renderAvatar(chat, "w-9 h-9", "0.7rem")}
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-start">
                        <span className="truncate" style={{ fontSize: "0.84rem", fontWeight: 600, color: "#0F172A" }}>{otherName}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {chat.blocked && <span style={{ fontSize: "0.6rem", color: "#c0392b", backgroundColor: "rgba(192,57,43,0.1)", borderRadius: 6, padding: "1px 5px" }}>Заблокирован</span>}
                          {unreadMine > 0 && !chat.blocked && (
                            <span className="px-1.5 py-0.5 rounded-full text-xs" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" }}>
                              {unreadMine > 99 ? "99+" : unreadMine}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="truncate" style={{ fontSize: "0.73rem", color: "#164884" }}>{chat.listingTitle}</p>
                      <p className="truncate" style={{ fontSize: "0.72rem", color: "#475569" }}>
                        {lastMessage?.text || (lastMessage?.imageUrl ? "📷 Фото" : "Нет сообщений")}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          {!selectedChat ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3" style={{ color: "#6B7283" }}>
              <MessageCircle size={48} />
              <p style={{ fontSize: "0.88rem" }}>Выберите чат</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-5 py-3 border-b border-border" style={{ backgroundColor: "#FFFFFF" }}>
                <div 
                  className="flex items-center gap-3 cursor-pointer" 
                  onClick={goToProfile}
                >
                  {renderAvatar(selectedChat, "w-9 h-9", "0.7rem")}
                  <div>
                    <p style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0F172A" }}>{otherParticipantName}</p>
                    <p style={{ fontSize: "0.71rem", color: "#164884" }}>{selectedChat.listingTitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!selectedChat.blocked && selectedChat.participantId !== "support" && (
                    <>
                      <button onClick={() => setShowReport(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg" style={{ backgroundColor: "rgba(108,140,255,0.08)", color: "#164884", fontSize: "0.76rem" }}>
                        <AlertTriangle size={13} /> Пожаловаться
                      </button>
                      <button onClick={() => setShowBlockModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg" style={{ backgroundColor: "rgba(192,57,43,0.08)", color: "#c0392b", fontSize: "0.76rem" }}>
                        <Ban size={13} /> Заблокировать
                      </button>
                    </>
                  )}
                  {selectedChat.blocked && selectedChat.participantId !== "support" && selectedChat.blockedBy === currentUser?.id && (
                    <button onClick={() => setShowUnblockModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg" style={{ backgroundColor: "rgba(39,174,96,0.08)", color: "#27ae60", fontSize: "0.76rem" }}>
                      <Shield size={13} /> Разблокировать
                    </button>
                  )}
                  {canDelete && (
                    <button onClick={() => setShowDeleteModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg" style={{ backgroundColor: "rgba(149,165,166,0.08)", color: "#475569", fontSize: "0.76rem" }}>
                      <Trash2 size={13} /> Удалить
                    </button>
                  )}
                </div>
              </div>

              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                {selectedChat.messages.map(msg => {
                  const isMine = msg.senderId === currentUser?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                      <div style={{ maxWidth: "70%" }}>
                        {msg.imageUrl && <img src={msg.imageUrl} alt="" className="rounded-xl mb-1 cursor-pointer max-h-52" onClick={() => openImage(msg.imageUrl!)} />}
                        {msg.text && (
                          <div className="px-4 py-2.5 rounded-2xl break-words" style={{
                            backgroundColor: isMine ? "#3D63F5" : "#E2E8F0",
                            color: isMine ? "#FFFFFF" : "#0F172A",
                            fontSize: "0.85rem", lineHeight: 1.5,
                            borderRadius: isMine ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                            wordBreak: "break-word"
                          }} data-no-i18n>
                            {msg.text}
                          </div>
                        )}
                        <p style={{ fontSize: "0.65rem", color: "#6B7283", marginTop: 3, textAlign: isMine ? "right" : "left" }}>{msg.time}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {!selectedChat.blocked ? (
                <div className="px-4 py-3 border-t border-border flex items-center gap-2">
                  <button onClick={() => fileRef.current?.click()} className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(108,140,255,0.08)", color: "#164884" }}>
                    <ImageIcon size={17} />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageSend} />
                  <input value={input} onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                    placeholder="Введите сообщение..." className="flex-1 px-4 py-2.5 rounded-xl border border-border outline-none"
                    style={{ backgroundColor: "rgba(22,72,132,0.04)", fontSize: "0.85rem", color: "#0F172A" }} />
                  <button onClick={handleSend} className="p-2.5 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
                    <Send size={17} />
                  </button>
                </div>
              ) : (
                <div className="px-4 py-3 text-center" style={{ fontSize: "0.82rem", color: "#c0392b", backgroundColor: "rgba(192,57,43,0.05)" }}>
                  Вы не можете писать в этот чат
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {renderModals()}
    </div>
  );
}