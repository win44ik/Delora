import { useState } from "react";
import { AlertTriangle, Clock, CheckCircle, XCircle, MessageSquare, Send, FileText, User, Package, MessageCircle as MessageCircleIcon } from "lucide-react";
import type { AppProps, AppReport } from "../types";

export default function MyReportsPage({ currentUser, reports, onAddReportComment, onNavigate }: AppProps) {
  const [selectedReport, setSelectedReport] = useState<AppReport | null>(null);
  const [replyText, setReplyText] = useState("");

  const myReports = reports?.filter(r => r.reporterId === currentUser?.id) ?? [];

  const getStatusInfo = (status: AppReport["status"]) => {
    const info: Record<AppReport["status"], { label: string; color: string; bgColor: string; icon: typeof Clock }> = {
      pending: { label: "На рассмотрении", color: "#f39c12", bgColor: "rgba(243,156,18,0.1)", icon: Clock },
      in_progress: { label: "В обработке", color: "#3498db", bgColor: "rgba(52,152,219,0.1)", icon: Clock },
      need_info: { label: "Требуется информация", color: "#e67e22", bgColor: "rgba(230,126,34,0.1)", icon: AlertTriangle },
      approved: { label: "Жалоба удовлетворена", color: "#27ae60", bgColor: "rgba(39,174,96,0.1)", icon: CheckCircle },
      rejected: { label: "Жалоба отклонена", color: "#c0392b", bgColor: "rgba(192,57,43,0.1)", icon: XCircle },
      closed: { label: "Закрыта", color: "#95a5a6", bgColor: "rgba(149,165,166,0.1)", icon: CheckCircle },
    };
    return info[status] || info.pending;
  };

  const getReportTypeInfo = (type: AppReport["reportType"]) => {
    const info: Record<AppReport["reportType"], { label: string; icon: typeof Package }> = {
      listing: { label: "Объявление", icon: Package },
      user: { label: "Пользователь", icon: User },
      chat: { label: "Чат", icon: MessageCircleIcon },
      message: { label: "Сообщение", icon: MessageSquare },
    };
    return info[type] || info.listing;
  };

  const handleSendReply = (reportId: string) => {
    if (!replyText.trim() || !onAddReportComment) return;
    onAddReportComment(reportId, replyText.trim(), false);
    setReplyText("");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "1.8rem", color: "#0F172A", marginBottom: 8 }}>
          Мои жалобы
        </h1>
        <p style={{ fontSize: "0.9rem", color: "#475569", lineHeight: 1.6 }}>
          История всех жалоб, отправленных через платформу
        </p>
      </div>

      {/* Empty state */}
      {myReports.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "rgba(108,140,255,0.1)" }}>
            <FileText size={36} style={{ color: "#164884" }} />
          </div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A", marginBottom: 8 }}>
            У вас нет жалоб
          </h3>
          <p style={{ fontSize: "0.88rem", color: "#475569", textAlign: "center", maxWidth: 400, lineHeight: 1.6 }}>
            Здесь будут отображаться все жалобы, которые вы отправляли на объявления, пользователей или чаты.
          </p>
        </div>
      )}

      {/* Reports list */}
      {myReports.length > 0 && !selectedReport && (
        <div className="space-y-4">
          {myReports.map((report) => {
            const statusInfo = getStatusInfo(report.status);
            const typeInfo = getReportTypeInfo(report.reportType);
            const StatusIcon = statusInfo.icon;
            const TypeIcon = typeInfo.icon;

            return (
            <button
  key={report.id}
  onClick={() => setSelectedReport(report)}
  className="w-full text-left rounded-2xl border border-border p-4 transition-all hover:shadow-lg"
  style={{ backgroundColor: "#FFFFFF" }}
>
  <div className="flex items-start gap-3 mb-3">
    <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(108,140,255,0.1)" }}>
      <TypeIcon size={18} style={{ color: "#164884" }} />
    </div>
    
    <div className="flex-1 min-w-0">
      <div className="flex flex-wrap items-center gap-1 mb-1">
        <span className="text-[11px]" style={{ color: "#475569" }}>
          Обращение #{report.id.slice(-6).toUpperCase()}
        </span>
        <span className="text-[10px]" style={{ color: "#6B7283" }}>•</span>
        <span className="text-[11px]" style={{ color: "#475569" }}>
          {typeInfo.label}
        </span>
      </div>
      
      <h3 className="text-sm sm:text-base font-semibold break-words" style={{ color: "#0F172A", marginBottom: 2 }} data-no-i18n>
        {report.targetTitle}
      </h3>
      <p className="text-sm break-words" style={{ color: "#475569" }}>
        {report.reason}
      </p>
    </div>
  </div>

  <div className="flex flex-wrap items-center justify-between gap-1 pt-2 border-t border-border">
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] whitespace-nowrap" style={{
      backgroundColor: statusInfo.bgColor,
      color: statusInfo.color,
      fontWeight: 500,
    }}>
      <StatusIcon size={10} />
      {statusInfo.label}
    </span>
    <span className="text-[10px] sm:text-xs whitespace-nowrap" style={{ color: "#6B7283" }}>
      {new Date(report.createdAt).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "short",
        year: "numeric"
      })}
    </span>
  </div>

  {report.adminResponse && (
    <div className="mt-3 pt-3 border-t border-border">
      <p className="text-[11px] font-medium" style={{ color: "#164884", marginBottom: 2 }}>
        Ответ администрации
      </p>
      <p className="text-xs sm:text-sm break-words" style={{ color: "#0F172A", lineHeight: 1.5 }} data-no-i18n>
        {report.adminResponse.length > 80
          ? `${report.adminResponse.slice(0, 80)}...`
          : report.adminResponse}
      </p>
    </div>
  )}
  {/* Индикатор кликабельности */}
 <div className="flex justify-end mt-2 text-[10px] text-[#164884] font-medium">
  Подробнее →
</div>
</button>
            );
          })}
        </div>
      )}

      {/* Report detail view */}
      {selectedReport && (
        <div>
          <button
            onClick={() => setSelectedReport(null)}
            className="mb-6 flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
            style={{ backgroundColor: "rgba(108,140,255,0.08)", color: "#164884", fontSize: "0.85rem" }}
          >
            ← Назад к списку
          </button>

          <div className="rounded-2xl border border-border overflow-hidden" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="p-6 border-b border-border">
  <div className="flex flex-col sm:flex-row sm:items-start gap-3 mb-4">
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <span className="text-xs sm:text-sm" style={{ color: "#475569" }}>
          Обращение #{selectedReport.id.slice(-6).toUpperCase()}
        </span>
        <span className="text-[10px]" style={{ color: "#6B7283" }}>•</span>
        <span className="text-xs sm:text-sm" style={{ color: "#475569" }}>
          {getReportTypeInfo(selectedReport.reportType).label}
        </span>
      </div>
      <h2 className="text-lg sm:text-2xl font-semibold break-words" style={{ color: "#0F172A", marginBottom: 2 }} data-no-i18n>
        {selectedReport.targetTitle}
      </h2>
      <p className="text-xs sm:text-sm" style={{ color: "#475569" }}>
        Подана {new Date(selectedReport.createdAt).toLocaleDateString("ru-RU", {
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        })}
      </p>
    </div>
    {(() => {
      const statusInfo = getStatusInfo(selectedReport.status);
      const StatusIcon = statusInfo.icon;
      return (
        <span className="flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-full whitespace-nowrap text-[8px] sm:text-xs shrink-0" style={{
          backgroundColor: statusInfo.bgColor,
          color: statusInfo.color,
          fontWeight: 500,
        }}>
          <StatusIcon size={12} />
          {statusInfo.label}
        </span>
      );
    })()}
  </div>

              {/* Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p style={{ fontSize: "0.75rem", color: "#475569", marginBottom: 4 }}>Причина обращения</p>
                  <p style={{ fontSize: "0.88rem", color: "#0F172A", fontWeight: 500 }}>{selectedReport.reason}</p>
                </div>
                <div>
                  <p style={{ fontSize: "0.75rem", color: "#475569", marginBottom: 4 }}>Последнее обновление</p>
                  <p style={{ fontSize: "0.88rem", color: "#0F172A", fontWeight: 500 }}>
                    {new Date(selectedReport.updatedAt).toLocaleDateString("ru-RU", {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                  </p>
                </div>
              </div>

              {selectedReport.comment && (
                <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: "rgba(108,140,255,0.05)" }}>
                  <p style={{ fontSize: "0.75rem", color: "#164884", fontWeight: 500, marginBottom: 6 }}>
                    Подробное описание
                  </p>
                  <p style={{ fontSize: "0.85rem", color: "#0F172A", lineHeight: 1.6 }} data-no-i18n>
                    {selectedReport.comment}
                  </p>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="p-6 border-b border-border">
              <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "#0F172A", marginBottom: 16 }}>
                Ход рассмотрения
              </h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(108,140,255,0.1)" }}>
                    <AlertTriangle size={14} style={{ color: "#164884" }} />
                  </div>
                  <div className="flex-1">
                    <p style={{ fontSize: "0.82rem", color: "#0F172A", fontWeight: 500, marginBottom: 2 }}>
                      Жалоба зарегистрирована
                    </p>
                    <p style={{ fontSize: "0.75rem", color: "#475569" }}>
                      {new Date(selectedReport.createdAt).toLocaleDateString("ru-RU", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                      })}
                    </p>
                  </div>
                </div>

                {selectedReport.status !== "pending" && (
                  <div className="flex gap-3">
                    <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(52,152,219,0.1)" }}>
                      <Clock size={14} style={{ color: "#3498db" }} />
                    </div>
                    <div className="flex-1">
                      <p style={{ fontSize: "0.82rem", color: "#0F172A", fontWeight: 500, marginBottom: 2 }}>
                        На рассмотрении
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "#475569" }}>
                        {new Date(selectedReport.updatedAt).toLocaleDateString("ru-RU", {
                          day: "numeric",
                          month: "long",
                          year: "numeric"
                        })}
                      </p>
                    </div>
                  </div>
                )}

                {(selectedReport.status === "approved" || selectedReport.status === "rejected" || selectedReport.status === "closed") && (
                  <div className="flex gap-3">
                    <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{
                      backgroundColor: selectedReport.status === "approved" ? "rgba(39,174,96,0.1)" : "rgba(192,57,43,0.1)"
                    }}>
                      {selectedReport.status === "approved" ? (
                        <CheckCircle size={14} style={{ color: "#27ae60" }} />
                      ) : (
                        <XCircle size={14} style={{ color: "#c0392b" }} />
                      )}
                    </div>
                    <div className="flex-1">
                      <p style={{ fontSize: "0.82rem", color: "#0F172A", fontWeight: 500, marginBottom: 2 }}>
                        Решение принято
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "#475569" }}>
                        {new Date(selectedReport.updatedAt).toLocaleDateString("ru-RU", {
                          day: "numeric",
                          month: "long",
                          year: "numeric"
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Admin response */}
            {selectedReport.adminResponse && (
              <div className="p-6 border-b border-border">
                <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "#0F172A", marginBottom: 12 }}>
                  Ответ администрации
                </h3>
                <div className="p-4 rounded-xl" style={{ backgroundColor: "rgba(39,174,96,0.05)", borderLeft: "3px solid #27ae60" }}>
                  <p style={{ fontSize: "0.88rem", color: "#0F172A", lineHeight: 1.6 }} data-no-i18n>
                    {selectedReport.adminResponse}
                  </p>
                </div>
              </div>
            )}

            {/* Comments/Discussion */}
            {(selectedReport.adminComments || selectedReport.userComments) && (
              <div className="p-6 border-b border-border">
                <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "#0F172A", marginBottom: 12 }}>
                  Обсуждение
                </h3>
                <div className="space-y-3">
                  {[...(selectedReport.adminComments ?? []), ...(selectedReport.userComments ?? [])]
                    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                    .map((comment) => {
                      const isAdmin = selectedReport.adminComments?.some(c => c.id === comment.id);
                      return (
                        <div key={comment.id} className={`flex ${isAdmin ? "justify-start" : "justify-end"}`}>
                          <div style={{ maxWidth: "80%" }}>
                            <div className="flex items-center gap-2 mb-1">
                              <span style={{ fontSize: "0.75rem", fontWeight: 500, color: isAdmin ? "#164884" : "#0F172A" }} data-no-i18n>
                                {comment.authorName}
                              </span>
                              <span style={{ fontSize: "0.7rem", color: "#6B7283" }}>
                                {new Date(comment.createdAt).toLocaleDateString("ru-RU", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </span>
                            </div>
                            <div className="px-4 py-2.5 rounded-xl" style={{
                              backgroundColor: isAdmin ? "rgba(108,140,255,0.08)" : "rgba(22,72,132,0.04)",
                              color: "#0F172A",
                              fontSize: "0.85rem",
                              lineHeight: 1.6,
                            }} data-no-i18n>
                              {comment.text}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Reply input (only if status is need_info) */}
            {selectedReport.status === "need_info" && (
              <div className="p-6">
                <h3 style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0F172A", marginBottom: 12 }}>
                  Предоставить дополнительную информацию
                </h3>
                <div className="flex gap-3">
                  <textarea
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="Введите ваш ответ..."
                    rows={3}
                    className="flex-1 px-4 py-3 rounded-xl border border-border outline-none resize-none"
                    style={{ backgroundColor: "rgba(22,72,132,0.04)", fontSize: "0.85rem", color: "#0F172A" }}
                  />
                  <button
                    onClick={() => handleSendReply(selectedReport.id)}
                    className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
