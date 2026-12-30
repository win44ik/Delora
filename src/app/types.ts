export type Page =
  | "auth"
  | "forgot-password"
  | "admin"
  | "home"
  | "categories"
  | "profile"
  | "settings"
  | "create"
  | "chat"
  | "notifications"
  | "favorites"
  | "support"
  | "faq"
  | "listing-detail"
  | "portfolio-detail"
  | "public-profile"
  | "blocked-users"
  | "my-reports"
  | "about"
  | "how-it-works"
  | "benefits"
  | "rules"
  | "safety"
  | "terms"
  | "privacy"
  | "listing-rules"
  | "data-processing"
  | "wishlist";

export interface AppUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  city: string;
  phone: string;
  bio: string;
  avatar: string | null;
  isAdmin: boolean;
  createdAt: string;
  blockedUsers?: {
    userId: string;
    userName: string;
    userCity: string;
    userAvatar: string | null;
    blockedAt: string;
    reason: string;
    chatId?: string;
  }[];
  wishlist?: WishlistItem[];
}

export interface WishlistItem {
  id: string;
  title: string;
  category: string;
  subcategory?: string;
  description: string;
  createdAt: string;
}

export type ListingStatus = "pending" | "approved" | "rejected";

export type ListingKind = "order" | "service";

export interface AppListing {
  id: string;
  title: string;
  category: string;
  subcategory?: string;
  description: string;
  /** Срок выполнения, дней */
  days?: string;
  /** Цена / бюджет в BYN (строка для совместимости с формой) */
  price?: string;
  /** @deprecated старое поле бартера — оставлено для старых записей в Firebase */
  exchange?: string;
  byAgreement: boolean;
  quantity: string;
  unit: string;
  city: string;
  photos: string[];
  status: ListingStatus;
  rejectionComment?: string;
  userId: string;
  userName: string;
  createdAt: string;
  isCompleted?: boolean;
  completedAt?: string;
  condition?: string;
  /** Заказ (ищу исполнителя) или услуга (предлагаю) */
  kind?: ListingKind;
}

export interface AppMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  imageUrl?: string;
  time: string;
  read?: boolean;
}

export interface AppChat {
  id: string;
  participantId: string;
  participantName: string;
  participantInitials: string;
  participantAvatar?: string | null;
  participantNames?: Record<string, string>;
  participantAvatars?: Record<string, string | null>;
  listingTitle: string;
  listingId?: string | null;
  messages: AppMessage[];
  blocked: boolean;
  blockedReason?: string | null;
  blockedBy?: string;
  blockedUser?: string;
  deleted?: boolean;
  updatedAt: string;
  participants: string[];
  isSupportChat?: boolean;
  lastMessage?: string;
  unreadCount?: number;
  unreadBy?: Record<string, number>;
}

export interface AppNotification {
  id: string;
  userId?: string;
  type: string;
  text: string;
  read: boolean;
  createdAt: string;
}

export interface ReportComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface AppReport {
  id: string;
  reportType: "listing" | "user" | "chat" | "message";
  targetId: string;
  targetTitle: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  comment?: string;
  status: "pending" | "in_progress" | "need_info" | "approved" | "rejected" | "closed";
  adminResponse?: string;
  adminComments?: ReportComment[];
  userComments?: ReportComment[];
  createdAt: string;
  updatedAt: string;
  listingId?: string;
  listingTitle?: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  targetId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export type NavigateOptions = {
  listingId?: string;
  userId?: string;
  reportId?: string;
  chatId?: string;
  portfolioId?: string;
};

export type MaybePromise<T = void> = T | Promise<T>;

export interface AppProps {
  currentUser: AppUser | null;
  users: AppUser[];
  listings: AppListing[];
  approvedListings: AppListing[];
  userListings: AppListing[];
  notifications: AppNotification[];
  chats: AppChat[];
  favorites: string[];
  reports: AppReport[];
  reviews?: Review[];
  portfolioItems?: any[];
  onBlockUserFromProfile?: (userId: string, reason: string) => Promise<void>;
  onUnblockUserFromProfile?: (userId: string) => Promise<void>;
  onReportUserFromProfile?: (userId: string, reason: string, details: string) => Promise<void>;
  unreadCount: number;
  totalUnreadMessages?: number;
  wishlistNewCount?: number;
  onMarkListingAsCompleted?: (listingId: string) => Promise<void>;
  onMarkWishlistSuggestionsAsViewed?: () => void;
  wishlist?: WishlistItem[];
  onAddToWishlist?: (item: Omit<WishlistItem, "id" | "createdAt">) => void;
  onRemoveFromWishlist?: (itemId: string) => void;
  wishlistSuggestions?: AppListing[];
  currentPage: Page;
  selectedChatId?: string;
  navigateToChat?: (chatId: string) => void;
  selectedListingId?: string;
  selectedUserId?: string;
  selectedReportId?: string;
  selectedCity?: string;
  isAdmin?: boolean;
  canSwitchAdminMode?: boolean;
  adminViewAsUser?: boolean;
  onToggleAdminViewAsUser?: (viewAsUser: boolean) => void;
  onDeleteReview?: (reviewId: string) => MaybePromise;
  onApprovePortfolio?: (id: string) => MaybePromise;
  onRejectPortfolio?: (id: string, comment: string) => MaybePromise;
  selectedCategory?: string | null;
  allChats?: AppChat[];
  onCategorySelect?: (category: string | null) => void;
  onCityChange?: (city: string) => void;
  requireAuth?: (action: () => void) => void;
  onNavigate: (page: Page, options?: NavigateOptions) => void;
  onLogin?: (email: string, password: string, remember: boolean) => string | null;
  onRegister?: (data: { firstName: string; lastName: string; email: string; password: string }) => string | null;
  onLogout?: () => void;
  onUpdateUser: (updates: Partial<AppUser>) => MaybePromise<boolean | void>;
  onAddListing: (
    data: Omit<AppListing, "id" | "createdAt" | "status" | "rejectionComment" | "userId" | "userName">,
    files?: { name: string; data: string }[]
  ) => Promise<void>;
  onApproveListing: (id: string) => MaybePromise;
  onRejectListing: (id: string, comment: string) => MaybePromise;
  onUpdateListing?: (id: string, data: Partial<AppListing>) => MaybePromise;
  onDeleteListing?: (id: string) => MaybePromise;
  onToggleFavorite: (id: string) => void;
  onSendMessage: (chatId: string, text: string, imageUrl?: string) => MaybePromise<boolean | void>;
  onStartChat: (participantId: string, participantName: string, listingTitle: string, listingId?: string | null) => MaybePromise<string | null>;
  onBlockChat: (chatId: string, reason: string) => MaybePromise;
  onUnblockChat: (chatId: string) => MaybePromise;
  onDeleteChat: (chatId: string) => MaybePromise;
  onBlockUser: (userId: string, reason: string) => MaybePromise;
  onUnblockUser: (userId: string) => MaybePromise;
  onMarkNotificationsRead: () => void;
  onAddNotification: (data: { type: string; text: string }) => void;
  onAddReport: (
    data: Omit<AppReport, "id" | "createdAt" | "status" | "updatedAt" | "adminComments" | "userComments">
  ) => MaybePromise;
  onResolveReport: (id: string) => MaybePromise;
  onUpdateReportStatus: (id: string, status: AppReport["status"], adminResponse?: string) => MaybePromise;
  onAddReportComment: (reportId: string, text: string, isAdmin: boolean) => MaybePromise;
  onSupportReply?: (chatId: string, text: string) => MaybePromise<boolean | void>;
  onAddReview?: (targetId: string, rating: number, comment: string) => MaybePromise<boolean>;
}
