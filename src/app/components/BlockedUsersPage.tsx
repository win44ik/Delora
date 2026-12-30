import { useState } from "react";
import { Ban, User, MapPin, Calendar, Shield, MessageCircle, AlertCircle } from "lucide-react";
import type { AppProps } from "../types";

export default function BlockedUsersPage({ currentUser, users, onUnblockUser, onNavigate, onStartChat }: AppProps) {
  const [unblockingId, setUnblockingId] = useState<string | null>(null);
  
  // Получаем список заблокированных пользователей из существующей структуры
  const blockedEntries = currentUser?.blockedUsers || [];
  
  // Находим полные данные пользователей
  const blockedUsersList = blockedEntries
    .map(entry => {
      const user = users.find(u => u.id === entry.userId);
      return user ? { ...user, blockInfo: entry } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
  
  const handleUnblock = async (userId: string) => {
    if (window.confirm("Вы уверены, что хотите разблокировать этого пользователя?")) {
      setUnblockingId(userId);
      await onUnblockUser?.(userId);
      setUnblockingId(null);
    }
  };
  
  const handleStartChat = async (user: any) => {
    const userName = `${user.firstName} ${user.lastName}`.trim();
    await onStartChat?.(user.id, userName, "Возобновление общения");
  };
  
  if (blockedUsersList.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-16 bg-white rounded-xl shadow-sm">
          <Shield size={64} className="mx-auto mb-4" style={{ color: "#6B7283" }} />
          <h2 className="text-xl font-semibold mb-2" style={{ color: "#0F172A" }}>
            Нет заблокированных пользователей
          </h2>
          <p className="text-gray-500">
            Здесь будут отображаться пользователи, которых вы заблокировали
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "#0F172A" }}>
          Заблокированные пользователи
        </h1>
        <p className="text-gray-500 mt-1">
          Вы заблокировали {blockedUsersList.length} {blockedUsersList.length === 1 ? "пользователя" : "пользователей"}
        </p>
      </div>
      
      <div className="space-y-4">
        {blockedUsersList.map(({ id, firstName, lastName, avatar, city, blockInfo }) => (
          <div key={id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                    {avatar ? (
                      <img src={avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-bold" style={{ color: "#164884" }}>
                        {firstName?.[0]}{lastName?.[0]}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-1" style={{ color: "#0F172A" }} data-no-i18n>
                      {firstName} {lastName}
                    </h3>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-2">
                      {city && (
                        <div className="flex items-center gap-1">
                          <MapPin size={14} />
                          <span>{city}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <AlertCircle size={14} />
                        <span>Причина: {blockInfo?.reason || "Не указана"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        <span>
                          Заблокирован: {blockInfo?.blockedAt 
                            ? new Date(blockInfo.blockedAt).toLocaleDateString("ru-RU")
                            : "Дата неизвестна"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStartChat({ id, firstName, lastName })}
                    className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
                    style={{ backgroundColor: "rgba(108,140,255,0.1)", color: "#164884" }}
                  >
                    <MessageCircle size={16} />
                    Написать
                  </button>
                  
                  <button
                    onClick={() => onNavigate("public-profile", { userId: id })}
                    className="px-4 py-2 rounded-lg border transition-all"
                    style={{ borderColor: "#6B7283", color: "#0F172A" }}
                  >
                    Профиль
                  </button>
                  
                  <button
                    onClick={() => handleUnblock(id)}
                    disabled={unblockingId === id}
                    className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
                    style={{ backgroundColor: "#27ae60", color: "white" }}
                  >
                    <Ban size={16} />
                    {unblockingId === id ? "Разблокировка..." : "Разблокировать"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}