import "../styles/fonts.css";
import { useState, useEffect, useRef, useMemo, type ReactNode } from "react";
import { Routes, Route, useNavigate, useLocation, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "../services/firebase";

import type { Page, AppUser, AppListing, AppNotification, AppChat, AppReport, ReportComment, WishlistItem, Review } from "./types";
import { useAuth } from "../context/AuthContext";
import { ADMIN_EMAILS } from "./constants";
import { compressImageDataUrl, packFilesWithinBudget } from "./utils/files";

// Компоненты страниц
import AuthPage from "./components/AuthPage";
import ForgotPasswordPage from "./components/ForgotPasswordPage";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./components/HomePage";
import ProfilePage from "./components/ProfilePage";
import SettingsPage from "./components/SettingsPage";
import CreateListingPage from "./components/CreateListingPage";
import ChatPage from "./components/ChatPage";
import AdminPage from "./components/AdminPage";
import FAQPage from "./components/FAQPage";
import NotificationsPage from "./components/NotificationsPage";
import FavoritesPage from "./components/FavoritesPage";
import CategoriesPage from "./components/CategoriesPage";
import ListingDetailPage from "./components/ListingDetailPage";
import PortfolioDetailPage from "./components/PortfolioDetailPage";
import PublicProfilePage from "./components/PublicProfilePage";
import BlockedUsersPage from "./components/BlockedUsersPage";
import MyReportsPage from "./components/MyReportsPage";
import AuthRequiredModal from "./components/AuthRequiredModal";
import SupportChatPage from "./components/SupportChatPage";

// Страницы футера
import AboutPage from "./components/AboutPage";
import HowItWorksPage from "./components/HowItWorksPage";
import BenefitsPage from "./components/BenefitsPage";
import RulesPage from "./components/RulesPage";
import SafetyPage from "./components/SafetyPage";
import TermsPage from "./components/TermsPage";
import PrivacyPage from "./components/PrivacyPage";
import ListingRulesPage from "./components/ListingRulesPage";
import DataProcessingPage from "./components/DataProcessingPage";

const PROTECTED_PAGES: Page[] = [
  "profile",
  "settings",
  "create",
  "chat",
  "notifications",
  "blocked-users",
  "my-reports",
  "support",
];

const listingCollectionName = (kind?: string) => (kind === "service" ? "services" : "orders");

function ProtectedRoute({ children, isAuthed }: { children: ReactNode; isAuthed: boolean }) {
  if (!isAuthed) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function AdminRoute({ children, isAuthed, isAdmin }: { children: ReactNode; isAuthed: boolean; isAdmin: boolean }) {
  if (!isAuthed) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  const { currentUser: firebaseUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminAccount = !!firebaseUser?.email && ADMIN_EMAILS.map(e => e.toLowerCase()).includes(firebaseUser.email.toLowerCase());
  const [adminViewAsUser, setAdminViewAsUser] = useState<boolean>(() => {
    try { return localStorage.getItem("delora_admin_view_as_user") === "1"; } catch { return false; }
  });
  const effectiveViewAsUser = isAdminAccount && adminViewAsUser;
  const isAdmin = isAdminAccount && !adminViewAsUser;

  useEffect(() => {
    if (!firebaseUser) {
      setAdminViewAsUser(false);
      try { localStorage.removeItem("delora_admin_view_as_user"); } catch {}
    }
  }, [firebaseUser]);

  const handleToggleAdminViewAsUser = (viewAs: boolean) => {
    if (!isAdminAccount) return;
    setAdminViewAsUser(viewAs);
    try { localStorage.setItem("delora_admin_view_as_user", viewAs ? "1" : "0"); } catch {}
    if (viewAs && location.pathname.startsWith("/admin")) {
      navigate("/", { replace: true });
    }
  };

  const [selectedListingId, setSelectedListingId] = useState<string>();
  const [selectedUserId, setSelectedUserId] = useState<string>();
  const [selectedReportId, setSelectedReportId] = useState<string>();
  const [selectedChatId, setSelectedChatId] = useState<string>();
  const supportCreationRef = useRef<Promise<string> | null>(null);

  const [listings, setListings] = useState<AppListing[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [reports, setReports] = useState<AppReport[]>([]);
  const [allChats, setAllChats] = useState<AppChat[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [, setReportsLoading] = useState(false);
  const [, setChatsLoading] = useState(false);

  const [notifications, setNotifs] = useState<AppNotification[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { const s = localStorage.getItem("bf_favorites"); return s ? JSON.parse(s) : []; } catch { return []; }
  });

  const [viewedSuggestions, setViewedSuggestions] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("bf_viewed_suggestions");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [selectedCity, setSelectedCity] = useState<string>("Вся Беларусь");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const currentUser = useMemo<AppUser | null>(() => {
    if (!firebaseUser) return null;
    const userFromFirestore = users.find(u => u.id === firebaseUser.uid);
    if (userFromFirestore) {
      return {
        ...userFromFirestore,
        isAdmin,
        blockedUsers: userFromFirestore.blockedUsers || [],
        wishlist: userFromFirestore.wishlist || [],
      };
    }
    const email = firebaseUser.email || "";
    return {
      id: firebaseUser.uid,
      firstName: firebaseUser.displayName?.split(" ")[0] || "",
      lastName: firebaseUser.displayName?.split(" ").slice(1).join(" ") || "",
      email,
      city: "",
      phone: "",
      bio: "",
      avatar: firebaseUser.photoURL || null,
      isAdmin,
      createdAt: new Date().toISOString(),
      blockedUsers: [],
      wishlist: [],
    };
  }, [firebaseUser, users, isAdmin]);

  // Однократное создание документа профиля, если его ещё нет
  useEffect(() => {
    if (!firebaseUser?.uid) return;
    const uid = firebaseUser.uid;
    let cancelled = false;
    const userRef = doc(db, "users", uid);
    getDoc(userRef)
      .then(async (snap) => {
        if (cancelled || snap.exists()) return;
        const email = firebaseUser.email || "";
        const [firstName = "", ...rest] = (firebaseUser.displayName || "").split(" ");
        await setDoc(userRef, {
          firstName,
          lastName: rest.join(" "),
          email,
          city: "",
          phone: "",
          bio: "",
          avatar: firebaseUser.photoURL || null,
          isAdmin: email ? ADMIN_EMAILS.map(e => e.toLowerCase()).includes(email.toLowerCase()) : false,
          createdAt: new Date().toISOString(),
          blockedUsers: [],
          wishlist: [],
        });
      })
      .catch(err => console.warn("Не удалось создать профиль в Firestore:", err));
    return () => { cancelled = true; };
  }, [firebaseUser?.uid]);

  // Объявления: витрина approved всем, свои (в т.ч. pending) владельцу, все — админу.
  // Без orderBy, чтобы не требовать композитных индексов; сортировка на клиенте.
  useEffect(() => {
    setListingsLoading(true);
    const mapDoc = (d: any) => {
      const data = d.data() || {};
      return {
        id: d.id,
        ...data,
        photos: Array.isArray(data.photos) ? data.photos : [],
        status: data.status || "approved",
      } as AppListing;
    };
    let approved: AppListing[] = [];
    let mine: AppListing[] = [];
    let all: AppListing[] = [];

    const apply = () => {
      const map = new Map<string, AppListing>();
      approved.forEach(l => map.set(l.id, l));
      mine.forEach(l => map.set(l.id, l));
      all.forEach(l => map.set(l.id, l));
      const merged = Array.from(map.values()).sort(
        (a, b) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0)
      );
      setListings(merged);
      setListingsLoading(false);
    };

    if (isAdmin && firebaseUser) {
      const unsub = onSnapshot(
        collection(db, "listings"),
        (snap) => { all = snap.docs.map(mapDoc); apply(); },
        (err) => { console.error("listings (admin)", err); setListingsLoading(false); }
      );
      return () => unsub();
    }

    const unsubApproved = onSnapshot(
      query(collection(db, "listings"), where("status", "==", "approved")),
      (snap) => { approved = snap.docs.map(mapDoc); apply(); },
      (err) => { console.error("listings approved", err); setListingsLoading(false); }
    );

    let unsubMine: (() => void) | undefined;
    if (firebaseUser) {
      unsubMine = onSnapshot(
        query(collection(db, "listings"), where("userId", "==", firebaseUser.uid)),
        (snap) => { mine = snap.docs.map(mapDoc); apply(); },
        (err) => console.error("listings mine", err)
      );
    }

    return () => {
      unsubApproved();
      if (unsubMine) unsubMine();
    };
  }, [firebaseUser?.uid, isAdmin]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        setUsers(snapshot.docs.map(d => {
          const data: any = { id: d.id, ...d.data() };
          delete data.password; // пароли никогда не используем из документов
          return data as AppUser;
        }));
        setUsersLoading(false);
      },
      (err) => {
        console.error("users", err);
        setUsersLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!firebaseUser) {
      setReports([]);
      setReportsLoading(false);
      return;
    }
    const q = isAdmin
      ? query(collection(db, "reports"))
      : query(collection(db, "reports"), where("reporterId", "==", firebaseUser.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as AppReport));
        list.sort((a, b) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0));
        setReports(list);
        setReportsLoading(false);
      },
      (err) => {
        console.error("reports", err);
        setReports([]);
        setReportsLoading(false);
      }
    );
    return unsubscribe;
  }, [firebaseUser?.uid, isAdmin]);

  useEffect(() => {
    if (!firebaseUser) {
      setAllChats([]);
      setChatsLoading(false);
      return;
    }
    const q = isAdmin
      ? query(collection(db, "chats"))
      : query(collection(db, "chats"), where("participants", "array-contains", firebaseUser.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setAllChats(snapshot.docs.map(d => {
          const data: any = d.data() || {};
          return {
            id: d.id,
            ...data,
            messages: Array.isArray(data.messages) ? data.messages : [],
            participants: Array.isArray(data.participants) ? data.participants : [],
          } as AppChat;
        }));
        setChatsLoading(false);
      },
      (err) => {
        console.error("chats", err);
        setChatsLoading(false);
      }
    );
    return unsubscribe;
  }, [firebaseUser?.uid, isAdmin]);

  useEffect(() => {
    if (!firebaseUser) {
      setNotifs([]);
      return;
    }
    const q = query(collection(db, "notifications"), where("userId", "==", firebaseUser.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const userNotifs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as AppNotification));
        userNotifs.sort((a, b) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0));
        setNotifs(userNotifs);
      },
      (err) => console.error("notifications", err)
    );
    return unsubscribe;
  }, [firebaseUser?.uid]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "reviews"),
      (snapshot) => setReviews(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Review))),
      (err) => console.error("reviews", err)
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    try { localStorage.setItem("bf_favorites", JSON.stringify(favorites)); } catch {}
  }, [favorites]);

  // Синхронизация выбранных сущностей с URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const listingId = params.get("listingId");
    const userId = params.get("userId");
    const reportId = params.get("reportId");
    const chatId = params.get("chatId");
    if (listingId) setSelectedListingId(listingId);
    if (userId) setSelectedUserId(userId);
    if (reportId) setSelectedReportId(reportId);
    setSelectedChatId(chatId || undefined);
  }, [location.pathname, location.search]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  const sendNotification = async (userId: string, type: string, text: string) => {
    if (!userId) return;
    try {
      await addDoc(collection(db, "notifications"), {
        userId,
        type,
        text,
        read: false,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Ошибка отправки уведомления:", error);
    }
  };

  const onAddListing = async (
    data: Omit<AppListing, "id" | "createdAt" | "status" | "rejectionComment" | "userId" | "userName">,
    files: { name: string; data: string }[] = []
  ) => {
    if (!currentUser) throw new Error("Нужно войти в аккаунт");
    const userName = `${currentUser.firstName} ${currentUser.lastName}`.trim() || currentUser.email?.split("@")[0] || "Пользователь";

    const rawPhotos = (Array.isArray(data.photos) ? data.photos : [])
      .filter(p => typeof p === "string" && p.startsWith("data:"))
      .slice(0, 7);

    const preparedPhotos: string[] = [];
    for (const p of rawPhotos) {
      try {
        preparedPhotos.push(p.length > 350_000 ? await compressImageDataUrl(p, 1000, 0.7, 250_000) : p);
      } catch {
        preparedPhotos.push(p);
      }
    }
    const { kept: packedPhotos } = packFilesWithinBudget(
      preparedPhotos.map((d, i) => ({ name: String(i), data: d })),
      650_000
    );
    const photosSafe = packedPhotos.map(x => x.data);

    // Фото уже хранятся в photos; в подколлекцию files кладём только не-фото файлы (каждый в своём документе)
    const nonImageFiles = files
      .filter(f => f && typeof f.data === "string" && !f.data.startsWith("data:image") && !/\.(png|jpe?g|gif|webp|svg)$/i.test(f.name || ""))
      .slice(0, 10);
    for (const f of nonImageFiles) {
      if (f.data.length > 745_000) {
        throw new Error(`Файл «${f.name}» слишком большой после подготовки (максимум ~500 КБ).`);
      }
    }

    const raw: Record<string, unknown> = {
      title: (data.title || "").trim(),
      category: data.category || "",
      subcategory: data.subcategory || "",
      description: (data.description || "").trim(),
      days: data.days || "",
      price: data.price || "",
      byAgreement: !!data.byAgreement,
      quantity: data.quantity || "",
      unit: data.unit || "",
      city: data.city || "",
      photos: photosSafe,
      status: isAdmin ? "approved" : "pending",
      rejectionComment: "",
      userId: currentUser.id,
      userName,
      createdAt: new Date().toISOString(),
      isCompleted: false,
      kind: data.kind || "order",
    };
    if ((data as any).condition) raw.condition = (data as any).condition;

    const newListing = Object.fromEntries(
      Object.entries(raw).filter(([, v]) => v !== undefined)
    );

    try {
      const created = await addDoc(collection(db, "listings"), newListing);
      const typedCol = listingCollectionName(raw.kind as string);
      try {
        await setDoc(doc(db, typedCol, created.id), { ...newListing, id: created.id, sourceCollection: "listings" });
      } catch (mirrorErr) {
        console.warn("mirror listing to", typedCol, mirrorErr);
      }
      for (const file of nonImageFiles) {
        await addDoc(collection(db, "listings", created.id, "files"), {
          name: file.name || "file",
          data: file.data,
        });
        try {
          await addDoc(collection(db, typedCol, created.id, "files"), {
            name: file.name || "file",
            data: file.data,
          });
        } catch {}
      }
      if (isAdmin) {
        await sendNotification(currentUser.id, "listing_approved", `«${raw.title}» опубликовано на бирже.`);
      } else {
        await sendNotification(
          currentUser.id,
          "listing_pending",
          `«${raw.title}» отправлено на модерацию. После проверки администратором оно появится на витрине.`
        );
      }
    } catch (err: any) {
      console.error("onAddListing", err);
      const code = err?.code || "";
      const msg = err?.message || String(err);
      if (code === "permission-denied" || /permission/i.test(msg)) {
        throw new Error("Нет прав на публикацию объявления. Попробуйте выйти и заново войти в аккаунт.");
      }
      if (/exceeds|too large|size/i.test(msg)) {
        throw new Error("Превышен максимальный размер данных объявления. Уберите часть фото или файлов.");
      }
      throw new Error(msg || "Ошибка при создании заказа/услуги");
    }
  };

  const onApproveListing = async (id: string) => {
    if (!isAdmin) { alert("Модерация доступна только администратору."); return; }
    const listing = listings.find(l => l.id === id);
    if (!listing) return;
    try {
      await updateDoc(doc(db, "listings", id), { status: "approved", rejectionComment: "" });
      for (const col of ["orders", "services"]) {
        try { await updateDoc(doc(db, col, id), { status: "approved", rejectionComment: "" }); } catch {}
      }
      await sendNotification(listing.userId, "listing_approved", `Объявление «${listing.title}» одобрено и опубликовано.`);
    } catch (err: any) {
      alert(err?.message || "Не удалось одобрить объявление.");
    }
  };

  const onRejectListing = async (id: string, comment: string) => {
    if (!isAdmin) { alert("Модерация доступна только администратору."); return; }
    const listing = listings.find(l => l.id === id);
    if (!listing) return;
    try {
      await updateDoc(doc(db, "listings", id), { status: "rejected", rejectionComment: comment || "" });
      for (const col of ["orders", "services"]) {
        try { await updateDoc(doc(db, col, id), { status: "rejected", rejectionComment: comment || "" }); } catch {}
      }
      await sendNotification(listing.userId, "listing_rejected", `Объявление «${listing.title}» отклонено.${comment ? ` Причина: ${comment}` : ""}`);
    } catch (err: any) {
      alert(err?.message || "Не удалось отклонить объявление.");
    }
  };

  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);

  useEffect(() => {
    if (!isAdmin) {
      setPortfolioItems([]);
      return;
    }
    const unsub = onSnapshot(
      collection(db, "portfolioItems"),
      (snap) => {
        setPortfolioItems(
          snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a: any, b: any) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0))
        );
      },
      (err) => console.error("portfolioItems", err)
    );
    return unsub;
  }, [isAdmin]);

  const onApprovePortfolio = async (id: string) => {
    if (!isAdmin) { alert("Модерация доступна только администратору."); return; }
    const item = portfolioItems.find((p) => p.id === id);
    if (!item?.userId) return;
    try {
      await updateDoc(doc(db, "portfolioItems", id), { status: "approved", rejectionComment: "" });
      try { await updateDoc(doc(db, "portfolios", id), { status: "approved", rejectionComment: "" }); } catch {}
      await updateDoc(doc(db, "users", item.userId, "portfolio", id), { status: "approved", rejectionComment: "" });
      await sendNotification(item.userId, "portfolio_approved", `Кейс портфолио «${item.title}» одобрен и опубликован.`);
    } catch (e: any) {
      console.error("portfolio approve", e);
      alert(e?.message || "Не удалось одобрить кейс.");
    }
  };

  const onRejectPortfolio = async (id: string, comment: string) => {
    if (!isAdmin) { alert("Модерация доступна только администратору."); return; }
    const item = portfolioItems.find((p) => p.id === id);
    if (!item?.userId) return;
    try {
      await updateDoc(doc(db, "portfolioItems", id), { status: "rejected", rejectionComment: comment || "" });
      try { await updateDoc(doc(db, "portfolios", id), { status: "rejected", rejectionComment: comment || "" }); } catch {}
      await updateDoc(doc(db, "users", item.userId, "portfolio", id), {
        status: "rejected",
        rejectionComment: comment || "",
      });
      await sendNotification(
        item.userId,
        "portfolio_rejected",
        `Кейс портфолио «${item.title}» отклонён.${comment ? ` Причина: ${comment}` : ""}`
      );
    } catch (e: any) {
      console.error("portfolio reject", e);
      alert(e?.message || "Не удалось отклонить кейс.");
    }
  };

  const onUpdateListing = async (id: string, data: Partial<AppListing>) => {
    const listing = listings.find(l => l.id === id);
    if (!listing || !currentUser) return;
    if (!isAdmin && listing.userId !== currentUser.id) {
      alert("Редактировать объявление может только его автор.");
      return;
    }
    const clean: Record<string, unknown> = { ...data };
    delete clean.userId;
    delete clean.id;
    delete clean.createdAt;
    if (Array.isArray(clean.photos)) {
      const { kept } = packFilesWithinBudget(
        (clean.photos as string[]).filter(p => typeof p === "string").map((d, i) => ({ name: String(i), data: d })),
        650_000
      );
      clean.photos = kept.map(x => x.data);
    }
    if (!isAdmin) {
      clean.status = "pending";
      clean.rejectionComment = "";
    }
    const payload = Object.fromEntries(Object.entries(clean).filter(([, v]) => v !== undefined));
    try {
      await updateDoc(doc(db, "listings", id), payload);
      const newKind = (payload.kind as string) || listing.kind || "order";
      const target = listingCollectionName(newKind);
      const other = target === "orders" ? "services" : "orders";
      try { await setDoc(doc(db, target, id), { ...listing, ...payload, id }, { merge: true }); } catch {}
      try { await deleteDoc(doc(db, other, id)); } catch {}
      if (!isAdmin || payload.status === "pending") {
        await sendNotification(listing.userId, "listing_updated", `Объявление «${listing.title}» отправлено на повторную модерацию.`);
      }
    } catch (err: any) {
      alert(err?.message || "Не удалось сохранить изменения объявления.");
      throw err;
    }
  };

  const onDeleteListing = async (id: string) => {
    const listing = listings.find(l => l.id === id);
    if (!listing || !currentUser) return;
    if (!isAdmin && listing.userId !== currentUser.id) {
      alert("Удалить объявление может только его автор или администратор.");
      return;
    }
    try {
      await deleteDoc(doc(db, "listings", id));
      for (const col of ["orders", "services"]) {
        try { await deleteDoc(doc(db, col, id)); } catch {}
      }
      if (listing.userId !== currentUser.id) {
        await sendNotification(listing.userId, "listing_deleted", `Объявление «${listing.title}» удалено администратором.`);
      }
    } catch (err: any) {
      alert(err?.message || "Не удалось удалить объявление.");
    }
  };

  const onAddReport = async (data: Omit<AppReport, "id" | "createdAt" | "status" | "updatedAt" | "adminComments" | "userComments">) => {
    if (!currentUser) { alert("Чтобы отправить жалобу, войдите в аккаунт."); return; }
    const report: Omit<AppReport, "id"> = {
      ...data,
      reporterId: currentUser.id,
      reporterName: `${currentUser.firstName} ${currentUser.lastName}`.trim() || currentUser.email?.split("@")[0] || "Пользователь",
      status: "pending",
      adminComments: [],
      userComments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    try {
      await addDoc(collection(db, "reports"), report);
      await sendNotification(currentUser.id, "report", "Жалоба отправлена. Мы рассмотрим её в ближайшее время.");
    } catch (err: any) {
      alert(err?.message || "Не удалось отправить жалобу.");
      throw err;
    }
  };

  const onResolveReport = async (id: string) => {
    if (!isAdmin) { alert("Только администратор может закрывать жалобы."); return; }
    try {
      await updateDoc(doc(db, "reports", id), { status: "closed", updatedAt: new Date().toISOString() });
    } catch (err: any) {
      alert(err?.message || "Не удалось обновить жалобу.");
    }
  };

  const onUpdateReportStatus = async (id: string, status: AppReport["status"], adminResponse?: string) => {
    if (!isAdmin) { alert("Только администратор может менять статус жалобы."); return; }
    try {
      await updateDoc(doc(db, "reports", id), { status, adminResponse: adminResponse || "", updatedAt: new Date().toISOString() });
      const report = reports.find(r => r.id === id);
      if (report) {
        const statusLabels: Record<AppReport["status"], string> = {
          pending: "на рассмотрении",
          in_progress: "в обработке",
          need_info: "требуется информация",
          approved: "удовлетворена",
          rejected: "отклонена",
          closed: "закрыта",
        };
        await sendNotification(report.reporterId, "report", `Статус жалобы #${id.slice(-6).toUpperCase()} изменен: ${statusLabels[status]}`);
      }
    } catch (err: any) {
      alert(err?.message || "Не удалось обновить статус жалобы.");
    }
  };

  const onAddReportComment = async (reportId: string, text: string, isAdminUser: boolean) => {
    if (!currentUser) { alert("Войдите в аккаунт."); return; }
    if (!text.trim()) return;
    const report = reports.find(r => r.id === reportId);
    if (!report) return;
    const asAdmin = isAdmin && isAdminUser;
    if (!asAdmin && report.reporterId !== currentUser.id) {
      alert("Добавлять комментарии к жалобе может только её автор.");
      return;
    }
    const authorName = asAdmin
      ? "Администрация"
      : (`${currentUser.firstName} ${currentUser.lastName}`.trim() || currentUser.email?.split("@")[0] || "Пользователь");
    const comment: ReportComment = {
      id: `comment-${Date.now()}`,
      authorId: currentUser.id,
      authorName,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    const field = asAdmin ? "adminComments" : "userComments";
    const newComments = [...(report[field] || []), comment];
    try {
      await updateDoc(doc(db, "reports", reportId), { [field]: newComments, updatedAt: new Date().toISOString() });
      if (asAdmin) {
        await sendNotification(report.reporterId, "report", "Администратор ответил на вашу жалобу");
      }
    } catch (err: any) {
      alert(err?.message || "Не удалось отправить комментарий.");
    }
  };

  const navigateToChat = (chatId: string) => {
    setSelectedChatId(chatId);
    navigate(`/chat?chatId=${chatId}`);
  };

  const onStartChat = async (
    participantId: string,
    participantName: string,
    listingTitle: string,
    listingId?: string | null
  ): Promise<string | null> => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return null;
    }
    const myName = `${currentUser.firstName} ${currentUser.lastName}`.trim() || currentUser.email?.split("@")[0] || "Пользователь";

    try {
      if (participantId === "support") {
        const findSupport = () => allChats.find(c =>
          c.participantId === "support" &&
          Array.isArray(c.participants) &&
          c.participants.includes(currentUser.id) &&
          !c.deleted
        );
        const existingChat = findSupport();
        if (existingChat) {
          navigateToChat(existingChat.id);
          return existingChat.id;
        }
        if (supportCreationRef.current) {
          const id = await supportCreationRef.current;
          navigateToChat(id);
          return id;
        }
        supportCreationRef.current = (async () => {
          const again = findSupport();
          if (again) return again.id;
          const newChat: Omit<AppChat, "id"> = {
            participantId: "support",
            participantName: "Служба поддержки",
            participantInitials: "СП",
            participantAvatar: null,
            participantNames: { [currentUser.id]: myName, support: "Служба поддержки" },
            participantAvatars: { [currentUser.id]: currentUser.avatar || null, support: null },
            listingTitle: "Чат с поддержкой",
            listingId: null,
            messages: [],
            blocked: false,
            unreadCount: 0,
            unreadBy: { [currentUser.id]: 0 },
            participants: [currentUser.id, "support"],
            updatedAt: new Date().toISOString(),
          };
          const docRef = await addDoc(collection(db, "chats"), newChat);
          return docRef.id;
        })();
        try {
          const id = await supportCreationRef.current;
          navigateToChat(id);
          return id;
        } finally {
          supportCreationRef.current = null;
        }
      }

      // Ищем существующий личный чат (в т.ч. ранее «удалённый» — восстановим)
      const existingChat = allChats.find(c =>
        c.participantId !== "support" &&
        Array.isArray(c.participants) &&
        c.participants.includes(currentUser.id) &&
        c.participants.includes(participantId) &&
        (listingId ? c.listingId === listingId : (c.listingTitle === listingTitle || !listingTitle))
      );
      const participant = users.find(u => u.id === participantId);
      const avatar = participant?.avatar || null;
      const initials = participantName.split(" ").map(w => w[0]).filter(Boolean).join("").slice(0, 2).toUpperCase() || "П";

      if (existingChat) {
        const participantNames = {
          ...(existingChat.participantNames || {}),
          [currentUser.id]: myName,
          [participantId]: participantName,
        };
        const participantAvatars = {
          ...(existingChat.participantAvatars || {}),
          [currentUser.id]: currentUser.avatar || null,
          [participantId]: avatar,
        };
        if (existingChat.deleted) {
          await updateDoc(doc(db, "chats", existingChat.id), { deleted: false, participantNames, participantAvatars });
        }
        navigateToChat(existingChat.id);
        return existingChat.id;
      }

      const newChat: Omit<AppChat, "id"> = {
        participantId,
        participantName,
        participantInitials: initials,
        participantAvatar: avatar,
        participantNames: { [currentUser.id]: myName, [participantId]: participantName },
        participantAvatars: { [currentUser.id]: currentUser.avatar || null, [participantId]: avatar },
        listingTitle: listingTitle || "Личное сообщение",
        listingId: listingId || null,
        messages: [],
        blocked: false,
        unreadCount: 0,
        unreadBy: { [currentUser.id]: 0, [participantId]: 0 },
        participants: [currentUser.id, participantId],
        updatedAt: new Date().toISOString(),
      };
      const docRef = await addDoc(collection(db, "chats"), newChat);
      navigateToChat(docRef.id);
      return docRef.id;
    } catch (err: any) {
      console.error("onStartChat", err);
      alert(err?.code === "permission-denied"
        ? "Не удалось открыть чат: нет прав на создание диалога."
        : (err?.message || "Не удалось открыть чат."));
      return null;
    }
  };

  const onSendMessage = async (chatId: string, text: string, imageUrl?: string): Promise<boolean> => {
    if (!currentUser) return false;
    const chat = allChats.find(c => c.id === chatId);
    if (!chat) { alert("Чат не найден."); return false; }
    if (chat.blocked) { alert("Чат заблокирован. Отправка сообщений недоступна."); return false; }
    if (!chat.participants?.includes(currentUser.id)) {
      alert("Вы не участник этого чата.");
      return false;
    }
    try {
      let safeImage = imageUrl;
      if (safeImage && safeImage.length > 300_000) {
        safeImage = await compressImageDataUrl(safeImage, 800, 0.65, 250_000);
      }
      const senderName = `${currentUser.firstName} ${currentUser.lastName}`.trim() || currentUser.email?.split("@")[0] || "Пользователь";
      const msg: any = {
        id: `msg-${Date.now()}`,
        senderId: currentUser.id,
        senderName,
        text: text || "",
        time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      };
      if (safeImage) msg.imageUrl = safeImage;

      const newMessages = [...(chat.messages || []), msg];
      if (JSON.stringify(newMessages).length > 880_000) {
        alert("Хранилище этого чата переполнено (лимит документа Firestore ~1 МБ). Удалите чат и начните новый или отправляйте файлы ссылкой.");
        return false;
      }

      const receiverId = chat.participants.find(p => p !== currentUser.id);
      const nextUnreadBy: Record<string, number> = { ...(chat.unreadBy || {}), [currentUser.id]: 0 };
      if (receiverId) nextUnreadBy[receiverId] = (nextUnreadBy[receiverId] || 0) + 1;
      const legacyUnread = receiverId ? (nextUnreadBy[receiverId] || 0) : (chat.unreadCount || 0);

      await updateDoc(doc(db, "chats", chatId), {
        messages: newMessages,
        updatedAt: new Date().toISOString(),
        unreadBy: nextUnreadBy,
        unreadCount: legacyUnread,
      });
      return true;
    } catch (err: any) {
      console.error("Ошибка при отправке сообщения:", err);
      alert(err?.message || "Не удалось отправить сообщение.");
      return false;
    }
  };

  const onSupportReply = async (chatId: string, text: string): Promise<boolean> => {
    if (!currentUser || !isAdmin) {
      alert("Отвечать от имени поддержки может только администратор.");
      return false;
    }
    const chat = allChats.find(c => c.id === chatId);
    if (!chat) { alert("Чат не найден."); return false; }
    if (chat.blocked) { alert("Чат заблокирован."); return false; }
    try {
      const msg: any = {
        id: `msg-${Date.now()}`,
        senderId: "support",
        senderName: "Служба поддержки",
        text,
        time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      };
      const newMessages = [...(chat.messages || []), msg];
      if (JSON.stringify(newMessages).length > 880_000) {
        alert("История чата переполнена (лимит документа ~1 МБ).");
        return false;
      }
      const userId = chat.participants?.find(p => p !== "support");
      const nextUnreadBy: Record<string, number> = { ...(chat.unreadBy || {}) };
      if (userId) nextUnreadBy[userId] = (nextUnreadBy[userId] || 0) + 1;
      await updateDoc(doc(db, "chats", chatId), {
        messages: newMessages,
        updatedAt: new Date().toISOString(),
        unreadBy: nextUnreadBy,
        unreadCount: userId ? nextUnreadBy[userId] : (chat.unreadCount || 0) + 1,
      });
      if (userId) {
        await sendNotification(userId, "support", "Вы получили ответ от поддержки.");
      }
      return true;
    } catch (err: any) {
      alert(err?.message || "Не удалось отправить ответ поддержки.");
      return false;
    }
  };

  const onBlockChat = async (chatId: string, reason: string) => {
    if (!currentUser) return;
    const chat = allChats.find(c => c.id === chatId);
    if (!chat) return;
    if (chat.participantId === "support") {
      await sendNotification(currentUser.id, "chat", "Чат с поддержкой нельзя заблокировать.");
      return;
    }
    const blockedUserId = chat.participants.find(p => p !== currentUser.id);
    if (!blockedUserId) return;
    try {
      await updateDoc(doc(db, "chats", chatId), {
        blocked: true,
        blockedReason: reason,
        blockedBy: currentUser.id,
        blockedUser: blockedUserId,
      });

      const blockedUser = users.find(u => u.id === blockedUserId);
      if (blockedUser) {
        const currentBlocked = currentUser.blockedUsers || [];
        if (!currentBlocked.some(b => b.userId === blockedUserId)) {
          const updatedBlocked = [...currentBlocked, {
            userId: blockedUserId,
            userName: `${blockedUser.firstName} ${blockedUser.lastName}`.trim(),
            userCity: blockedUser.city || "",
            userAvatar: blockedUser.avatar || null,
            blockedAt: new Date().toISOString(),
            reason,
            chatId,
          }];
          await updateDoc(doc(db, "users", currentUser.id), { blockedUsers: updatedBlocked });
        }
      }
      await sendNotification(currentUser.id, "chat", "Пользователь заблокирован.");
    } catch (err: any) {
      alert(err?.message || "Не удалось заблокировать пользователя.");
    }
  };

  const onUnblockChat = async (chatId: string) => {
    if (!currentUser) return;
    const chat = allChats.find(c => c.id === chatId);
    if (!chat) return;
    if (chat.participantId === "support") {
      await sendNotification(currentUser.id, "chat", "Чат с поддержкой не заблокирован.");
      return;
    }
    if (chat.blockedBy && chat.blockedBy !== currentUser.id) {
      await sendNotification(currentUser.id, "chat", "Разблокировать чат может только тот, кто его заблокировал.");
      return;
    }
    const unblockedUserId = chat.participants.find(p => p !== currentUser.id);
    try {
      await updateDoc(doc(db, "chats", chatId), {
        blocked: false,
        blockedReason: null,
        blockedBy: null,
        blockedUser: null,
      });
      if (unblockedUserId) {
        const updatedBlocked = (currentUser.blockedUsers || []).filter(b => b.userId !== unblockedUserId);
        await updateDoc(doc(db, "users", currentUser.id), { blockedUsers: updatedBlocked });
      }
      await sendNotification(currentUser.id, "chat", "Пользователь разблокирован.");
    } catch (err: any) {
      alert(err?.message || "Не удалось разблокировать пользователя.");
    }
  };

  const onDeleteChat = async (chatId: string) => {
    if (!currentUser) return;
    const chat = allChats.find(c => c.id === chatId);
    if (chat?.participantId === "support") {
      await sendNotification(currentUser.id, "chat", "Чат с поддержкой нельзя удалить.");
      return;
    }
    try {
      await updateDoc(doc(db, "chats", chatId), { deleted: true });
      await sendNotification(currentUser.id, "chat", "Чат удалён из списка.");
      if (selectedChatId === chatId) navigate("/chat");
    } catch (err: any) {
      alert(err?.message || "Не удалось удалить чат.");
    }
  };

  const onBlockUserFromProfile = async (userIdToBlock: string, reason: string) => {
    if (!currentUser) { alert("Войдите в аккаунт, чтобы заблокировать пользователя."); return; }
    if (userIdToBlock === currentUser.id) { alert("Нельзя заблокировать самого себя."); return; }
    try {
      const currentBlocked = currentUser.blockedUsers || [];
      if (currentBlocked.some(b => b.userId === userIdToBlock)) return;
      const blockedUser = users.find(u => u.id === userIdToBlock);
      if (!blockedUser) return;
      const newBlockedEntry = {
        userId: userIdToBlock,
        userName: `${blockedUser.firstName} ${blockedUser.lastName}`.trim(),
        userCity: blockedUser.city || "",
        userAvatar: blockedUser.avatar || null,
        blockedAt: new Date().toISOString(),
        reason: reason || "Без указания причины",
      };
      const updatedBlocked = [...currentBlocked, newBlockedEntry];
      await updateDoc(doc(db, "users", currentUser.id), { blockedUsers: updatedBlocked });

      const chatsToBlock = allChats.filter(chat =>
        chat.participants &&
        chat.participants.includes(currentUser.id) &&
        chat.participants.includes(userIdToBlock) &&
        chat.participantId !== "support"
      );
      for (const chat of chatsToBlock) {
        await updateDoc(doc(db, "chats", chat.id), {
          blocked: true,
          blockedReason: reason,
          blockedBy: currentUser.id,
          blockedUser: userIdToBlock,
        });
      }
      await sendNotification(currentUser.id, "block", `Пользователь ${newBlockedEntry.userName} заблокирован.`);
    } catch (err: any) {
      console.error("Ошибка блокировки:", err);
      alert(err?.message || "Не удалось заблокировать пользователя.");
    }
  };

  const onUnblockUserFromProfile = async (userIdToUnblock: string) => {
    if (!currentUser) return;
    try {
      const updatedBlocked = (currentUser.blockedUsers || []).filter(b => b.userId !== userIdToUnblock);
      await updateDoc(doc(db, "users", currentUser.id), { blockedUsers: updatedBlocked });

      const chatsToUnblock = allChats.filter(chat =>
        chat.participants &&
        chat.participants.includes(currentUser.id) &&
        chat.participants.includes(userIdToUnblock) &&
        chat.blockedBy === currentUser.id
      );
      for (const chat of chatsToUnblock) {
        await updateDoc(doc(db, "chats", chat.id), {
          blocked: false,
          blockedReason: null,
          blockedBy: null,
          blockedUser: null,
        });
      }
      await sendNotification(currentUser.id, "unblock", "Пользователь разблокирован");
    } catch (err: any) {
      console.error("Ошибка разблокировки:", err);
      alert(err?.message || "Не удалось разблокировать пользователя.");
    }
  };

  const onReportUserFromProfile = async (userId: string, reason: string, details: string) => {
    if (!currentUser) { alert("Войдите в аккаунт, чтобы отправить жалобу."); return; }
    const reportedUser = users.find(u => u.id === userId);
    if (!reportedUser) return;
    try {
      await onAddReport({
        reportType: "user",
        targetId: userId,
        targetTitle: `${reportedUser.firstName} ${reportedUser.lastName}`,
        reporterId: currentUser.id,
        reporterName: `${currentUser.firstName} ${currentUser.lastName}`.trim(),
        reason,
        comment: details,
      });
    } catch {
      /* alert уже показан в onAddReport */
    }
  };

  const onMarkListingAsCompleted = async (listingId: string) => {
    if (!currentUser) return;
    const listing = listings.find(l => l.id === listingId);
    if (!listing) { alert("Объявление не найдено"); return; }
    if (listing.userId !== currentUser.id && !isAdmin) {
      alert("Вы можете завершить только свои объявления");
      return;
    }
    if (window.confirm(`Отметить объявление "${listing.title}" как завершённое?\nОно станет недоступным для других пользователей.`)) {
      try {
        await updateDoc(doc(db, "listings", listingId), {
          isCompleted: true,
          completedAt: new Date().toISOString(),
        });
        for (const col of ["orders", "services"]) {
          try { await updateDoc(doc(db, col, listingId), { isCompleted: true, completedAt: new Date().toISOString() }); } catch {}
        }
        alert("Объявление отмечено как завершённое");
      } catch (err: any) {
        alert(err?.message || "Не удалось обновить объявление.");
      }
    }
  };

  const onToggleFavorite = (id: string) => setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const onAddToWishlist = (item: Omit<WishlistItem, "id" | "createdAt">) => {
    if (!currentUser) { setAuthModalOpen(true); return; }
    const newItem: WishlistItem = {
      id: `wish-${Date.now()}`,
      ...item,
      createdAt: new Date().toISOString(),
    };
    const updatedWishlist = [...(currentUser.wishlist || []), newItem];
    updateDoc(doc(db, "users", currentUser.id), { wishlist: updatedWishlist })
      .catch(err => alert(err?.message || "Не удалось сохранить запись."));
  };

  const onRemoveFromWishlist = (itemId: string) => {
    if (!currentUser) return;
    const updatedWishlist = (currentUser.wishlist || []).filter(i => i.id !== itemId);
    updateDoc(doc(db, "users", currentUser.id), { wishlist: updatedWishlist })
      .catch(err => alert(err?.message || "Не удалось удалить запись."));
  };

  const approvedListings = useMemo(() => listings.filter(l => l.status === "approved" && !l.isCompleted), [listings]);

  const getWishlistSuggestions = useMemo(() => {
    if (!currentUser?.wishlist?.length) return [];
    const suggestions: AppListing[] = [];
    for (const item of currentUser.wishlist) {
      const matches = approvedListings.filter(l =>
        l.userId !== currentUser.id &&
        (l.title.toLowerCase().includes(item.title.toLowerCase()) ||
          l.category === item.category)
      );
      suggestions.push(...matches);
    }
    return suggestions.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
  }, [currentUser?.wishlist, approvedListings]);

  const onMarkWishlistSuggestionsAsViewed = () => {
    if (!getWishlistSuggestions.length) return;
    const newViewed = new Set(viewedSuggestions);
    let hasChanges = false;
    getWishlistSuggestions.forEach((listing: AppListing) => {
      if (!newViewed.has(listing.id)) {
        newViewed.add(listing.id);
        hasChanges = true;
      }
    });
    if (hasChanges) {
      setViewedSuggestions(newViewed);
      localStorage.setItem("bf_viewed_suggestions", JSON.stringify([...newViewed]));
    }
  };

  const wishlistNewCount = useMemo(() => {
    if (!getWishlistSuggestions.length) return 0;
    return getWishlistSuggestions.filter(listing => !viewedSuggestions.has(listing.id)).length;
  }, [getWishlistSuggestions, viewedSuggestions]);

  const onMarkNotificationsRead = async () => {
    for (const notif of notifications) {
      if (!notif.read && notif.id) {
        try {
          await updateDoc(doc(db, "notifications", notif.id), { read: true });
        } catch (err) {
          console.warn("mark notification read", err);
        }
      }
    }
  };

  const requireAuth = (action: () => void) => {
    if (currentUser) action();
    else setAuthModalOpen(true);
  };

  const onAddReview = async (targetId: string, rating: number, comment: string): Promise<boolean> => {
    if (!currentUser) { setAuthModalOpen(true); return false; }
    if (targetId === currentUser.id) { alert("Нельзя оставить отзыв самому себе."); return false; }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) { alert("Оценка должна быть от 1 до 5."); return false; }
    if (reviews.some(r => r.reviewerId === currentUser.id && r.targetId === targetId)) {
      alert("Вы уже оставляли отзыв этому пользователю.");
      return false;
    }
    try {
      const reviewerName = `${currentUser.firstName} ${currentUser.lastName}`.trim() || currentUser.email?.split("@")[0] || "Пользователь";
      await addDoc(collection(db, "reviews"), {
        reviewerId: currentUser.id,
        reviewerName,
        targetId,
        rating,
        comment: (comment || "").trim(),
        createdAt: new Date().toISOString(),
      });
      await sendNotification(targetId, "review", `Пользователь ${reviewerName} оставил вам отзыв с оценкой ${rating} ★`);
      return true;
    } catch (err: any) {
      console.error("Ошибка при добавлении отзыва:", err);
      alert(err?.message || "Не удалось сохранить отзыв.");
      return false;
    }
  };

  const onDeleteReview = async (reviewId: string) => {
    if (!currentUser) return;
    const review = reviews.find(r => r.id === reviewId);
    if (!isAdmin && review?.reviewerId !== currentUser.id) {
      alert("Вы можете удалить только свой отзыв.");
      return;
    }
    if (window.confirm("Удалить этот отзыв навсегда?")) {
      try {
        await deleteDoc(doc(db, "reviews", reviewId));
      } catch (err: any) {
        alert(err?.message || "Не удалось удалить отзыв");
      }
    }
  };

  const onUpdateUser = async (updates: Partial<AppUser>): Promise<boolean> => {
    if (!currentUser) return false;
    const allowed: (keyof AppUser)[] = ["firstName", "lastName", "city", "phone", "bio", "avatar", "wishlist", "blockedUsers"];
    const clean: Record<string, unknown> = {};
    for (const k of allowed) {
      if (k in updates && (updates as any)[k] !== undefined) clean[k] = (updates as any)[k];
    }
    if (Object.keys(clean).length === 0) return true;
    try {
      await setDoc(doc(db, "users", currentUser.id), clean, { merge: true });
      setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...clean } : u));
      return true;
    } catch (err: any) {
      console.error("Ошибка обновления профиля:", err);
      alert(err?.message || "Не удалось сохранить изменения профиля.");
      return false;
    }
  };

  const userListings = currentUser ? listings.filter(l => l.userId === currentUser.id) : [];
  const unreadCount = notifications.filter(n => !n.read).length;

  const visibleChats = useMemo(() => {
    if (!currentUser) return [];
    const filtered = allChats.filter(c =>
      !c.deleted && c.participants && c.participants.includes(currentUser.id)
    );
    const supportList = filtered.filter(c => c.participantId === "support");
    const others = filtered.filter(c => c.participantId !== "support");
    let oneSupport: typeof supportList[0] | undefined;
    if (supportList.length > 0) {
      oneSupport = [...supportList].sort((a, b) => {
        const am = a.messages?.length || 0;
        const bm = b.messages?.length || 0;
        if (bm !== am) return bm - am;
        return new Date(a.updatedAt || 0).getTime() - new Date(b.updatedAt || 0).getTime();
      })[0];
    }
    const list = oneSupport ? [oneSupport, ...others] : others;
    return list.sort((a, b) => {
      const aIsSupport = a.participantId === "support";
      const bIsSupport = b.participantId === "support";
      if (aIsSupport && !bIsSupport) return -1;
      if (!aIsSupport && bIsSupport) return 1;
      return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
    });
  }, [allChats, currentUser]);

  // Пометить дубли чатов поддержки как deleted (один раз при обнаружении)
  useEffect(() => {
    if (!currentUser) return;
    const supportList = allChats.filter(c =>
      !c.deleted &&
      c.participantId === "support" &&
      Array.isArray(c.participants) &&
      c.participants.includes(currentUser.id)
    );
    if (supportList.length <= 1) return;
    const keep = [...supportList].sort((a, b) => {
      const am = a.messages?.length || 0;
      const bm = b.messages?.length || 0;
      if (bm !== am) return bm - am;
      return new Date(a.updatedAt || 0).getTime() - new Date(b.updatedAt || 0).getTime();
    })[0];
    supportList.filter(c => c.id !== keep.id).forEach(c => {
      updateDoc(doc(db, "chats", c.id), { deleted: true }).catch(() => {});
    });
  }, [allChats, currentUser]);

  const handleNavigate = (page: Page, options?: { listingId?: string; userId?: string; reportId?: string; chatId?: string; portfolioId?: string }) => {
    if (PROTECTED_PAGES.includes(page) && !currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (options?.portfolioId) {
      const qs = new URLSearchParams();
      qs.set("portfolioId", options.portfolioId);
      if (options.userId) {
        qs.set("userId", options.userId);
        setSelectedUserId(options.userId);
      }
      navigate(`/${page}?${qs.toString()}`);
      return;
    }
    if (options?.listingId) {
      setSelectedListingId(options.listingId);
      navigate(`/${page}?listingId=${options.listingId}`);
    } else if (options?.userId) {
      setSelectedUserId(options.userId);
      navigate(`/${page}?userId=${options.userId}`);
    } else if (options?.reportId) {
      setSelectedReportId(options.reportId);
      navigate(`/${page}?reportId=${options.reportId}`);
    } else if (options?.chatId) {
      navigateToChat(options.chatId);
    } else {
      navigate(`/${page}`);
    }
  };

  const totalUnreadMessages = useMemo(() => {
    if (!currentUser) return 0;
    return visibleChats.reduce((total, chat) => {
      const mine = chat.unreadBy && typeof chat.unreadBy[currentUser.id] === "number"
        ? chat.unreadBy[currentUser.id]
        : (chat.unreadCount || 0);
      return total + mine;
    }, 0);
  }, [visibleChats, currentUser]);

  const commonProps = {
    currentUser,
    users,
    listings,
    approvedListings,
    userListings,
    notifications,
    reviews,
    chats: visibleChats,
    favorites,
    reports,
    unreadCount,
    currentPage: (location.pathname.slice(1) as Page) || "home",
    selectedListingId,
    selectedUserId,
    selectedReportId,
    selectedChatId,
    selectedCity,
    selectedCategory,
    onBlockUserFromProfile,
    onUnblockUserFromProfile,
    onReportUserFromProfile,
    onMarkListingAsCompleted,
    isAdmin,
    canSwitchAdminMode: isAdminAccount,
    adminViewAsUser: effectiveViewAsUser,
    onToggleAdminViewAsUser: handleToggleAdminViewAsUser,
    allChats,
    onCategorySelect: setSelectedCategory,
    onNavigate: handleNavigate,
    onLogin: undefined,
    onRegister: undefined,
    onLogout: async () => {
      try {
        await logout();
      } catch (err) {
        console.error("logout", err);
      }
      navigate("/");
    },
    onUpdateUser,
    onAddListing,
    onApproveListing,
    onRejectListing,
    portfolioItems,
    onApprovePortfolio,
    onRejectPortfolio,
    onUpdateListing,
    onDeleteListing,
    onToggleFavorite,
    onSendMessage,
    onSupportReply,
    onStartChat,
    onBlockChat,
    onUnblockChat,
    onDeleteChat,
    onDeleteReview,
    onBlockUser: onBlockUserFromProfile,
    onUnblockUser: onUnblockUserFromProfile,
    onMarkNotificationsRead,
    onAddNotification: (data: { type: string; text: string }) => {
      if (currentUser) void sendNotification(currentUser.id, data.type, data.text);
    },
    onAddReport,
    onResolveReport,
    onUpdateReportStatus,
    onAddReportComment,
    onAddReview,
    onCityChange: setSelectedCity,
    requireAuth,
    navigateToChat,
    totalUnreadMessages,
    wishlist: currentUser?.wishlist || [],
    onAddToWishlist,
    onRemoveFromWishlist,
    wishlistSuggestions: getWishlistSuggestions,
    wishlistNewCount,
    onMarkWishlistSuggestionsAsViewed,
  };

  const isAuthScreen = location.pathname === "/auth" || location.pathname === "/forgot-password";
  const isAuthed = !!currentUser;

  const routes = (
    <Routes>
      <Route path="/auth" element={<AuthPage {...commonProps} />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage {...commonProps} />} />
      <Route path="/" element={<HomePage {...commonProps} />} />
      <Route path="/home" element={<HomePage {...commonProps} />} />
      <Route path="/about" element={<AboutPage {...commonProps} />} />
      <Route path="/how-it-works" element={<HowItWorksPage {...commonProps} />} />
      <Route path="/benefits" element={<BenefitsPage {...commonProps} />} />
      <Route path="/rules" element={<RulesPage {...commonProps} />} />
      <Route path="/safety" element={<SafetyPage {...commonProps} />} />
      <Route path="/terms" element={<TermsPage {...commonProps} />} />
      <Route path="/privacy" element={<PrivacyPage {...commonProps} />} />
      <Route path="/listing-rules" element={<ListingRulesPage {...commonProps} />} />
      <Route path="/data-processing" element={<DataProcessingPage {...commonProps} />} />
      <Route path="/categories" element={<CategoriesPage {...commonProps} />} />
      <Route path="/favorites" element={<FavoritesPage {...commonProps} />} />
      <Route path="/faq" element={<FAQPage {...commonProps} />} />
      <Route path="/listing-detail" element={<ListingDetailPage {...commonProps} />} />
      <Route path="/portfolio-detail" element={<PortfolioDetailPage {...commonProps} />} />
      <Route path="/public-profile" element={<PublicProfilePage {...commonProps} />} />
      <Route path="/user/:userId" element={<PublicProfilePage {...commonProps} />} />
      <Route path="/profile" element={<ProtectedRoute isAuthed={isAuthed}><ProfilePage {...commonProps} /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute isAuthed={isAuthed}><SettingsPage {...commonProps} /></ProtectedRoute>} />
      <Route path="/create" element={<ProtectedRoute isAuthed={isAuthed}><CreateListingPage {...commonProps} /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute isAuthed={isAuthed}><ChatPage {...commonProps} /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute isAuthed={isAuthed}><NotificationsPage {...commonProps} /></ProtectedRoute>} />
      <Route path="/blocked-users" element={<ProtectedRoute isAuthed={isAuthed}><BlockedUsersPage {...commonProps} /></ProtectedRoute>} />
      <Route path="/my-reports" element={<ProtectedRoute isAuthed={isAuthed}><MyReportsPage {...commonProps} /></ProtectedRoute>} />
      <Route path="/admin/:section?" element={<AdminRoute isAuthed={isAuthed} isAdmin={isAdmin}><AdminPage {...commonProps} /></AdminRoute>} />
      <Route path="/support" element={<ProtectedRoute isAuthed={isAuthed}><SupportChatPage {...commonProps} /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {!isAuthScreen && <Navbar {...commonProps} />}

      {location.pathname.startsWith("/admin") || isAuthScreen ? (
        <main className="flex-1">
          {routes}
        </main>
      ) : (
        <div className="flex flex-1 max-w-7xl mx-auto px-4 py-6 gap-3 w-full items-stretch">
          <Sidebar
            currentPage={location.pathname.slice(1) as Page || "home"}
            onNavigate={(page) => handleNavigate(page)}
            unreadCount={unreadCount}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
            totalUnreadMessages={totalUnreadMessages}
            wishlistNewCount={wishlistNewCount}
          />
          <main className="flex-1 min-w-0 pb-20 md:pb-0">
            {routes}
          </main>
        </div>
      )}

      {!isAuthScreen && <Footer onNavigate={(page) => handleNavigate(page)} />}

      {authModalOpen && (
        <AuthRequiredModal
          onClose={() => setAuthModalOpen(false)}
          onNavigate={() => {
            setAuthModalOpen(false);
            navigate("/auth");
          }}
        />
      )}
    </div>
  );
}
