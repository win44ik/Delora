import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Star, MapPin, Edit3, MessageCircle, Briefcase, CheckCircle,
  Users, Award, ArrowLeft, Inbox,
} from "lucide-react";
import { USERS, ORDERS, CATEGORIES } from "../data/mock";
import OrderCard from "../components/OrderCard";

const TABS = ["Заказы", "Выполненные", "Отзывы"] as const;
type Tab = typeof TABS[number];

const REVIEWS = [
  {
    id: "rv1",
    authorId: "u3",
    author: "Алексей Морозов",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&auto=format",
    rating: 5,
    text: "Отличная работа! Всё выполнено в срок, качество на высшем уровне. Обязательно обращусь снова.",
    date: "2025-01-10",
  },
  {
    id: "rv2",
    authorId: "u4",
    author: "Анна Козлова",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop&auto=format",
    rating: 4,
    text: "Хорошая работа, только были небольшие задержки с ответами, но результат понравился.",
    date: "2024-12-20",
  },
  {
    id: "rv3",
    authorId: "u5",
    author: "Дмитрий Соколов",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&auto=format",
    rating: 5,
    text: "Профессионал своего дела. Предложил несколько классных идей сверх задания — очень доволен.",
    date: "2024-11-15",
  },
];

function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "xs" }) {
  const cls = size === "xs" ? "w-3.5 h-3.5" : "w-4 h-4";
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cls}
          fill={i < Math.floor(rating) ? "#F59E0B" : "none"}
          style={{ color: "#F59E0B" }}
        />
      ))}
    </div>
  );
}

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("Заказы");

  const user = USERS.find(u => u.id === userId) ?? USERS.find(u => u.id === "me")!;
  const isMe = userId === "me" || !userId;

  const userOrders = ORDERS.filter(o => o.clientId === user.id);
  const completedOrders = ORDERS.filter(o => o.clientId === user.id && o.status === "completed");

  const roleBadge =
    user.role === "client"
      ? { label: "Заказчик", bg: "#CDF27E", color: "#241C40" }
      : { label: "Исполнитель", bg: "#6F4BF2", color: "#fff" };

  const joinedLabel = new Date(user.joinedAt).toLocaleDateString("ru-RU", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen pb-24 md:pb-12" style={{ backgroundColor: "#F8F6FF" }}>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-6 text-sm transition-colors hover:opacity-70"
          style={{ color: "#6B6B8A" }}
        >
          <ArrowLeft className="w-4 h-4" /> Назад
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start">

          {/* ── Left column ── */}
          <div className="flex flex-col gap-4">

            {/* User card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border" style={{ borderColor: "#E8E4FA" }}>
              <div className="flex flex-col items-center text-center">

                {/* Avatar */}
                <div className="relative mb-3">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-24 h-24 rounded-full object-cover border-4"
                    style={{ borderColor: "#A38DF2", backgroundColor: "#E8E4FA" }}
                  />
                </div>

                {/* Role badge */}
                <span
                  className="text-xs px-3 py-1 rounded-full font-semibold mb-3"
                  style={{ backgroundColor: roleBadge.bg, color: roleBadge.color }}
                >
                  {roleBadge.label}
                </span>

                {/* Name */}
                <h1
                  className="text-xl font-bold mb-2 font-display"
                  style={{ color: "#241C40" }}
                >
                  {user.name}
                </h1>

                {/* Rating */}
                <div className="flex items-center gap-1.5 mb-2">
                  <Stars rating={user.rating} />
                  <span className="text-sm font-medium" style={{ color: "#241C40" }}>{user.rating}</span>
                  <span className="text-xs" style={{ color: "#6B6B8A" }}>({user.reviews} отзывов)</span>
                </div>

                {/* City */}
                <div className="flex items-center gap-1 text-sm mb-1" style={{ color: "#6B6B8A" }}>
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{user.city}</span>
                </div>

                {/* Joined */}
                <p className="text-xs mb-4" style={{ color: "#6B6B8A" }}>
                  На Delora с {joinedLabel}
                </p>

                {/* Bio */}
                {user.bio && (
                  <p className="text-sm leading-relaxed text-left w-full" style={{ color: "#4a4a6a" }}>
                    {user.bio}
                  </p>
                )}
              </div>

              {/* CTA buttons */}
              <div className="flex flex-col gap-2 mt-5">
                {isMe ? (
                  <Link
                    to="/settings"
                    className="flex items-center justify-center gap-2 py-2.5 rounded-2xl border text-sm font-medium transition-colors hover:bg-purple-50"
                    style={{ borderColor: "#6F4BF2", color: "#6F4BF2" }}
                  >
                    <Edit3 className="w-4 h-4" /> Редактировать профиль
                  </Link>
                ) : (
                  <Link
                    to="/chat"
                    className="flex items-center justify-center gap-2 py-2.5 rounded-2xl text-sm font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "#6F4BF2", boxShadow: "0 4px 14px rgba(111,75,242,0.3)" }}
                  >
                    <MessageCircle className="w-4 h-4" /> Написать в чат
                  </Link>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border" style={{ borderColor: "#E8E4FA" }}>
              <h3 className="font-semibold mb-4 text-sm" style={{ color: "#241C40" }}>Статистика</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Briefcase, label: "Создано заказов", val: user.ordersCreated },
                  { icon: CheckCircle, label: "Выполнено", val: user.ordersCompleted },
                  { icon: Users, label: "Откликов", val: user.responses },
                  { icon: Award, label: "Рейтинг", val: user.rating },
                ].map((s, i) => (
                  <div key={i} className="p-3.5 rounded-2xl" style={{ backgroundColor: "#F0EBFF" }}>
                    <s.icon className="w-5 h-5 mb-2" style={{ color: "#6F4BF2" }} />
                    <p className="text-xl font-bold font-display" style={{ color: "#241C40" }}>{s.val}</p>
                    <p className="text-xs leading-tight mt-0.5" style={{ color: "#6B6B8A" }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right column ── */}
          <div>
            {/* Tabs */}
            <div
              className="flex gap-1 p-1 rounded-2xl mb-5"
              style={{ backgroundColor: "#EBE7FA" }}
            >
              {TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{
                    backgroundColor: activeTab === tab ? "#6F4BF2" : "transparent",
                    color: activeTab === tab ? "#fff" : "#6B6B8A",
                    boxShadow: activeTab === tab ? "0 2px 8px rgba(111,75,242,0.3)" : "none",
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab: Заказы */}
            {activeTab === "Заказы" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {userOrders.length === 0 ? (
                  <Empty text="Нет заказов" />
                ) : (
                  userOrders.map(o => <OrderCard key={o.id} order={o} />)
                )}
              </div>
            )}

            {/* Tab: Выполненные */}
            {activeTab === "Выполненные" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {completedOrders.length === 0 ? (
                  <Empty text="Нет выполненных заказов" />
                ) : (
                  completedOrders.map(o => <OrderCard key={o.id} order={o} />)
                )}
              </div>
            )}

            {/* Tab: Отзывы */}
            {activeTab === "Отзывы" && (
              <div className="flex flex-col gap-4">
                {REVIEWS.length === 0 ? (
                  <Empty text="Нет отзывов" />
                ) : (
                  REVIEWS.map(r => (
                    <div key={r.id} className="bg-white rounded-2xl p-5 shadow-sm border" style={{ borderColor: "#E8E4FA" }}>
                      <div className="flex items-start gap-3 mb-3">
                        {/* Clickable author avatar */}
                        <Link to={`/profile/${r.authorId}`} className="shrink-0">
                          <img
                            src={r.avatar}
                            alt={r.author}
                            className="w-8 h-8 rounded-full object-cover hover:ring-2 transition-all"
                            style={{ backgroundColor: "#E8E4FA", ringColor: "#A38DF2" } as React.CSSProperties}
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <Link
                              to={`/profile/${r.authorId}`}
                              className="font-semibold text-sm hover:text-purple-700 transition-colors"
                              style={{ color: "#241C40" }}
                            >
                              {r.author}
                            </Link>
                            <span className="text-xs shrink-0" style={{ color: "#6B6B8A" }}>
                              {new Date(r.date).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
                            </span>
                          </div>
                          <div className="mt-0.5">
                            <Stars rating={r.rating} size="xs" />
                          </div>
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: "#4a4a6a" }}>{r.text}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="col-span-2 text-center py-16" style={{ color: "#6B6B8A" }}>
      <Inbox className="w-14 h-14 mx-auto mb-4" style={{ color: "#E8E4FA" }} />
      <p className="text-sm">{text}</p>
    </div>
  );
}
