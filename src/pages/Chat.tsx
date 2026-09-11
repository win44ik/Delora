import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Send, Image, AlertTriangle, Ban, Trash2, ArrowLeft, X, Check,
} from "lucide-react";
import { CHATS, MESSAGES, USERS, type Message } from "../data/mock";

const ME = "me";

type ModalType = "report" | "block" | "delete" | "photo" | null;

const REPORT_REASONS = [
  "Мошенничество или обман",
  "Спам или навязчивая реклама",
  "Оскорбительное поведение",
  "Фейковый аккаунт",
  "Другое",
];

const BLOCK_REASONS = [
  "Нежелательные сообщения",
  "Оскорбительное поведение",
  "Подозрение в мошенничестве",
  "Другое",
];

export default function Chat() {
  const [activeChat, setActiveChat] = useState<string | null>(CHATS[0]?.id ?? null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>(MESSAGES as Message[]);
  const [showMobileList, setShowMobileList] = useState(true);
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportText, setReportText] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [blockedChats, setBlockedChats] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chat = CHATS.find(c => c.id === activeChat);
  const otherUserId = chat?.participants.find(p => p !== ME);
  const otherUser = USERS.find(u => u.id === otherUserId);
  const chatMessages = messages.filter(m => m.chatId === activeChat);
  const isBlocked = activeChat ? blockedChats.has(activeChat) : false;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length]);

  const send = () => {
    if (!message.trim() || !activeChat || isBlocked) return;
    setMessages(prev => [...prev, {
      id: `m${Date.now()}`,
      chatId: activeChat,
      senderId: ME,
      text: message,
      createdAt: new Date().toISOString(),
    }]);
    setMessage("");
  };

  const selectChat = (id: string) => {
    setActiveChat(id);
    setShowMobileList(false);
  };

  const handleBlock = () => {
    if (!activeChat) return;
    setBlockedChats(prev => new Set([...prev, activeChat]));
    setModal(null);
    setBlockReason("");
  };

  const handleDeleteChat = () => {
    if (!activeChat) return;
    setMessages(prev => prev.filter(m => m.chatId !== activeChat));
    setModal(null);
    setActiveChat(CHATS.find(c => c.id !== activeChat)?.id ?? null);
    setShowMobileList(true);
  };

  const fmt = (iso: string) =>
    new Date(iso).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="flex" style={{ height: "calc(100vh - 64px)", backgroundColor: "#F8F6FF" }}>

      {/* ── Chat list ── */}
      <div
        className={`${showMobileList ? "flex" : "hidden"} md:flex flex-col w-full md:w-80 shrink-0 bg-white border-r`}
        style={{ borderColor: "#E8E4FA" }}
      >
        <div className="px-5 py-4 border-b" style={{ borderColor: "#E8E4FA" }}>
          <h2 className="font-bold text-xl font-display" style={{ color: "#241C40" }}>Чаты</h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {CHATS.map(c => {
            const otherId = c.participants.find(p => p !== ME);
            const other = USERS.find(u => u.id === otherId);
            const active = c.id === activeChat;
            const blocked = blockedChats.has(c.id);

            return (
              <button
                key={c.id}
                onClick={() => selectChat(c.id)}
                className="w-full flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-purple-50 text-left border-b"
                style={{
                  backgroundColor: active ? "#F0EBFF" : "transparent",
                  borderColor: "#F8F6FF",
                }}
              >
                <div className="relative shrink-0">
                  <img
                    src={other?.avatar}
                    alt={other?.name}
                    className="w-11 h-11 rounded-full object-cover"
                    style={{ backgroundColor: "#E8E4FA" }}
                  />
                  <div
                    className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white"
                    style={{ backgroundColor: blocked ? "#6B6B8A" : "#2ECC71" }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="font-semibold text-sm truncate" style={{ color: "#241C40" }}>{other?.name}</p>
                    <span className="text-xs shrink-0 ml-1" style={{ color: "#6B6B8A" }}>
                      {fmt(c.lastMessageAt)}
                    </span>
                  </div>
                  {c.orderTitle && (
                    <p className="text-xs truncate mb-0.5 font-medium" style={{ color: "#6F4BF2" }}>{c.orderTitle}</p>
                  )}
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs truncate" style={{ color: "#6B6B8A" }}>{c.lastMessage}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {blocked && (
                        <span className="text-xs px-1.5 py-0.5 rounded-md" style={{ backgroundColor: "#FFF0F0", color: "#E74C3C" }}>
                          Заблок.
                        </span>
                      )}
                      {c.unread > 0 && !blocked && (
                        <span className="w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold animate-pulse"
                          style={{ backgroundColor: "#6F4BF2", color: "#fff" }}>
                          {c.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Message area ── */}
      <div className={`${showMobileList ? "hidden md:flex" : "flex"} flex-1 flex-col min-w-0`}>
        {activeChat && otherUser ? (
          <>
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-white border-b shrink-0" style={{ borderColor: "#E8E4FA" }}>
              <button
                onClick={() => setShowMobileList(true)}
                className="md:hidden p-1.5 rounded-lg hover:bg-purple-50 transition-colors"
                style={{ color: "#6B6B8A" }}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <Link to={`/profile/${otherUser.id}`} className="shrink-0 hover:opacity-80 transition-opacity">
                <img src={otherUser.avatar} alt={otherUser.name} className="w-10 h-10 rounded-full object-cover" style={{ backgroundColor: "#E8E4FA" }} />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/profile/${otherUser.id}`}
                  className="font-semibold text-sm truncate hover:text-purple-700 transition-colors block"
                  style={{ color: "#241C40" }}
                >
                  {otherUser.name}
                </Link>
                <p className="text-xs" style={{ color: isBlocked ? "#E74C3C" : "#2ECC71" }}>
                  {isBlocked ? "Заблокирован" : "Онлайн"}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <HeaderBtn
                  icon={AlertTriangle}
                  label="Пожаловаться"
                  color="#E74C3C"
                  bgHover="#FFF0F0"
                  onClick={() => setModal("report")}
                />
                <HeaderBtn
                  icon={Ban}
                  label={isBlocked ? "Разблок." : "Заблок."}
                  color="#6B6B8A"
                  bgHover="#F8F6FF"
                  onClick={() => isBlocked
                    ? setBlockedChats(prev => { const s = new Set(prev); s.delete(activeChat); return s; })
                    : setModal("block")}
                />
                <HeaderBtn
                  icon={Trash2}
                  label=""
                  color="#6B6B8A"
                  bgHover="#FFF0F0"
                  onClick={() => setModal("delete")}
                />
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-3" style={{ backgroundColor: "#F8F6FF" }}>
              {chatMessages.length === 0 && (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-sm" style={{ color: "#6B6B8A" }}>Нет сообщений. Начните диалог!</p>
                </div>
              )}
              {chatMessages.map(msg => {
                const isMe = msg.senderId === ME;
                const sender = USERS.find(u => u.id === msg.senderId);
                return (
                  <div
                    key={msg.id}
                    className="flex items-end gap-2"
                    style={{ flexDirection: isMe ? "row-reverse" : "row" }}
                  >
                    {!isMe && (
                      <img
                        src={sender?.avatar}
                        alt={sender?.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                        style={{ backgroundColor: "#E8E4FA" }}
                      />
                    )}
                    <div className="max-w-xs lg:max-w-md">
                      {msg.image && (
                        <img
                          src={msg.image}
                          alt="Фото"
                          className="rounded-2xl mb-1 max-w-[200px] cursor-zoom-in object-cover"
                          onClick={() => { setSelectedPhoto(msg.image!); setModal("photo"); }}
                        />
                      )}
                      {msg.text && (
                        <div
                          className="px-4 py-2.5 text-sm leading-relaxed"
                          style={{
                            backgroundColor: isMe ? "#6F4BF2" : "#fff",
                            color: isMe ? "#fff" : "#1A1A2E",
                            borderRadius: isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                            border: isMe ? "none" : "1px solid #E8E4FA",
                          }}
                        >
                          {msg.text}
                        </div>
                      )}
                      <p
                        className="text-xs mt-1"
                        style={{ color: "#6B6B8A", textAlign: isMe ? "right" : "left" }}
                      >
                        {fmt(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 bg-white border-t shrink-0" style={{ borderColor: "#E8E4FA" }}>
              {isBlocked ? (
                <div className="text-center py-2 text-sm rounded-xl" style={{ color: "#6B6B8A", backgroundColor: "#F8F6FF" }}>
                  Вы не можете писать в этот чат
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-xl hover:bg-purple-50 transition-colors shrink-0" style={{ color: "#6F4BF2" }}>
                    <Image className="w-5 h-5" />
                  </button>
                  <input
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
                    placeholder="Написать сообщение..."
                    className="flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                    style={{ borderColor: "#E8E4FA", backgroundColor: "#F8F6FF", color: "#1A1A2E" }}
                  />
                  <button
                    onClick={send}
                    disabled={!message.trim()}
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all hover:opacity-90 disabled:opacity-40"
                    style={{ backgroundColor: "#6F4BF2" }}
                  >
                    <Send className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center flex-col gap-3">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "#F0EBFF" }}>
              <Send className="w-7 h-7" style={{ color: "#6F4BF2" }} />
            </div>
            <p className="text-sm font-medium" style={{ color: "#6B6B8A" }}>Выберите чат, чтобы начать общение</p>
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {modal && modal !== "photo" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(36,28,64,0.6)", backdropFilter: "blur(4px)" }}
          onClick={() => setModal(null)}>
          <div
            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Report modal */}
            {modal === "report" && (
              <>
                <ModalHeader title="Пожаловаться" icon={AlertTriangle} color="#E74C3C" onClose={() => setModal(null)} />
                <div className="flex flex-col gap-2 mb-4">
                  {REPORT_REASONS.map(r => (
                    <button
                      key={r}
                      onClick={() => setReportReason(r)}
                      className="flex items-center gap-3 p-3 rounded-xl border text-left text-sm transition-colors"
                      style={{
                        borderColor: reportReason === r ? "#6F4BF2" : "#E8E4FA",
                        backgroundColor: reportReason === r ? "#F0EBFF" : "#F8F6FF",
                        color: "#1A1A2E",
                      }}
                    >
                      <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                        style={{ borderColor: reportReason === r ? "#6F4BF2" : "#E8E4FA" }}>
                        {reportReason === r && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#6F4BF2" }} />}
                      </div>
                      {r}
                    </button>
                  ))}
                </div>
                <textarea
                  value={reportText}
                  onChange={e => setReportText(e.target.value)}
                  placeholder="Опишите ситуацию подробнее (необязательно)..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none resize-none mb-4 transition-all focus:ring-2 focus:ring-purple-200"
                  style={{ borderColor: "#E8E4FA", backgroundColor: "#F8F6FF", color: "#1A1A2E" }}
                />
                <button
                  onClick={() => { setModal(null); setReportReason(""); setReportText(""); }}
                  disabled={!reportReason}
                  className="w-full py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40"
                  style={{ backgroundColor: "#E74C3C" }}
                >
                  Отправить жалобу
                </button>
              </>
            )}

            {/* Block modal */}
            {modal === "block" && (
              <>
                <ModalHeader title="Заблокировать пользователя" icon={Ban} color="#6B6B8A" onClose={() => setModal(null)} />
                <div
                  className="flex items-start gap-3 p-3 rounded-xl mb-4 text-sm"
                  style={{ backgroundColor: "#FFF8F0", color: "#E74C3C" }}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>После блокировки вы не сможете получать сообщения от этого пользователя</p>
                </div>
                <div className="flex flex-col gap-2 mb-4">
                  {BLOCK_REASONS.map(r => (
                    <button
                      key={r}
                      onClick={() => setBlockReason(r)}
                      className="flex items-center gap-3 p-3 rounded-xl border text-left text-sm transition-colors"
                      style={{
                        borderColor: blockReason === r ? "#6F4BF2" : "#E8E4FA",
                        backgroundColor: blockReason === r ? "#F0EBFF" : "#F8F6FF",
                        color: "#1A1A2E",
                      }}
                    >
                      <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                        style={{ borderColor: blockReason === r ? "#6F4BF2" : "#E8E4FA" }}>
                        {blockReason === r && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#6F4BF2" }} />}
                      </div>
                      {r}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleBlock}
                  disabled={!blockReason}
                  className="w-full py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40"
                  style={{ backgroundColor: "#241C40" }}
                >
                  Заблокировать
                </button>
              </>
            )}

            {/* Delete modal */}
            {modal === "delete" && (
              <>
                <ModalHeader title="Удалить чат" icon={Trash2} color="#E74C3C" onClose={() => setModal(null)} />
                <p className="text-sm mb-6" style={{ color: "#6B6B8A" }}>
                  Вы уверены, что хотите удалить этот чат? Все сообщения будут безвозвратно удалены.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setModal(null)}
                    className="flex-1 py-3 rounded-xl font-medium text-sm transition-colors"
                    style={{ backgroundColor: "#F0EBFF", color: "#6F4BF2" }}
                  >
                    Отмена
                  </button>
                  <button
                    onClick={handleDeleteChat}
                    className="flex-1 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:opacity-90"
                    style={{ backgroundColor: "#E74C3C" }}
                  >
                    Удалить
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Photo viewer */}
      {modal === "photo" && selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.85)" }}
          onClick={() => setModal(null)}
        >
          <button
            className="absolute top-5 right-5 w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <img
            src={selectedPhoto}
            alt="Фото"
            className="max-w-full max-h-full rounded-2xl object-contain"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

function HeaderBtn({
  icon: Icon, label, color, bgHover, onClick,
}: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  color: string;
  bgHover: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-xl border transition-colors hover:opacity-90"
      style={{ color, borderColor: "#E8E4FA" }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = bgHover)}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
    >
      <Icon className="w-3.5 h-3.5" />
      {label && <span className="hidden sm:block">{label}</span>}
    </button>
  );
}

function ModalHeader({
  title, icon: Icon, color, onClose,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  color: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}18` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <h3 className="font-semibold text-base" style={{ color: "#241C40" }}>{title}</h3>
      </div>
      <button
        onClick={onClose}
        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
        style={{ color: "#6B6B8A" }}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
