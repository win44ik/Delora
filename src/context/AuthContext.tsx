import React, { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
import {
  auth,
  googleProvider,
  db,
  sendVerificationEmail,
  sendPasswordReset,
} from "../services/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  User,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ADMIN_EMAILS } from "../app/constants";

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string, remember?: boolean) => Promise<User>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  sendEmailVerification: (user: User) => Promise<void>;
  resendVerification: (email: string, password: string) => Promise<{ alreadyVerified: boolean }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

function notVerifiedError() {
  return Object.assign(
    new Error("Email ещё не подтверждён. Перейдите по ссылке из письма или отправьте письмо повторно."),
    { code: "auth/email-not-verified" }
  );
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const register = async (email: string, password: string, firstName: string, lastName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    try {
      await updateProfile(user, { displayName: `${firstName} ${lastName}`.trim() });
      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          await setDoc(userRef, {
            firstName,
            lastName,
            email: user.email || email,
            city: "",
            phone: "",
            bio: "",
            avatar: null,
            isAdmin: ADMIN_EMAILS.includes((user.email || email).toLowerCase()),
            createdAt: new Date().toISOString(),
            blockedUsers: [],
            wishlist: [],
          });
        }
      } catch (profileErr) {
        console.warn("Не удалось сразу создать профиль в Firestore (создастся при первом входе):", profileErr);
      }
      await sendVerificationEmail(user);
      return user;
    } finally {
      // После регистрации сразу выходим: войти можно только после подтверждения email
      await signOut(auth);
    }
  };

  const login = async (email: string, password: string, remember = true) => {
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    if (!userCredential.user.emailVerified) {
      await signOut(auth);
      throw notVerifiedError();
    }
    return userCredential.user;
  };

  const resendVerification = async (email: string, password: string) => {
    await setPersistence(auth, browserSessionPersistence);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    try {
      if (userCredential.user.emailVerified) {
        return { alreadyVerified: true };
      }
      await sendVerificationEmail(userCredential.user);
      return { alreadyVerified: false };
    } finally {
      await signOut(auth);
    }
  };

  const loginWithGoogle = async () => {
    await setPersistence(auth, browserLocalPersistence);
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = (email: string) => sendPasswordReset(email);
  const sendEmailVerification = (user: User) => sendVerificationEmail(user);

  const isFirstAuthEvent = useRef(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // Только при восстановлении старой сохранённой сессии при загрузке страницы:
      // неподтверждённый password-аккаунт не должен оставаться залогиненным.
      // Новые входы/регистрации сами управляют signOut (чтобы не было гонки с письмом).
      const isInitialRestore = isFirstAuthEvent.current;
      isFirstAuthEvent.current = false;
      if (isInitialRestore && user && !user.emailVerified && user.providerData.some(p => p.providerId === "password")) {
        signOut(auth).finally(() => {
          setCurrentUser(null);
          setLoading(false);
        });
        return;
      }
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    login,
    register,
    loginWithGoogle,
    logout,
    resetPassword,
    sendEmailVerification,
    resendVerification,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
