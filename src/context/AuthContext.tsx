import { createContext, useContext, useState, ReactNode } from "react";

type Role = "client" | "freelancer" | null;

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { firstName: string; lastName: string; email: string; password: string; role: Role }) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>({
    id: "me",
    name: "Елена Смирнова",
    email: "elena@example.com",
    role: "client",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&auto=format",
  });

  const login = async (email: string, _password: string) => {
    await new Promise(r => setTimeout(r, 800));
    setUser({
      id: "me",
      name: "Елена Смирнова",
      email,
      role: "client",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&auto=format",
    });
  };

  const register = async (data: { firstName: string; lastName: string; email: string; password: string; role: Role }) => {
    await new Promise(r => setTimeout(r, 800));
    setUser({
      id: "me",
      name: `${data.firstName} ${data.lastName}`,
      email: data.email,
      role: data.role,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&auto=format",
    });
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
