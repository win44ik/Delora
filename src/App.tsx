import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import Footer from "./components/Footer";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import CreateOrder from "./pages/CreateOrder";
import OrderDetail from "./pages/OrderDetail";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Favorites from "./pages/Favorites";
import Notifications from "./pages/Notifications";
import Wishlist from "./pages/Wishlist";
import MyReports from "./pages/MyReports";
import Admin from "./pages/Admin";
import About from "./pages/About";
import HowItWorks from "./pages/HowItWorks";
import Benefits from "./pages/Benefits";
import Rules from "./pages/Rules";
import Safety from "./pages/Safety";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import ListingRules from "./pages/ListingRules";
import DataProcessing from "./pages/DataProcessing";
import FAQ from "./pages/FAQ";
import Support from "./pages/Support";

const NO_NAV = ["/auth", "/admin", "/forgot-password"];
const NO_FOOTER = ["/auth", "/admin", "/forgot-password", "/chat"];

function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const hideNav = NO_NAV.includes(location.pathname);
  const hideFooter = NO_FOOTER.includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col">
      {!hideNav && <Navbar />}
      <div className="flex-1">{children}</div>
      {!hideNav && !hideFooter && <Footer />}
      {!hideNav && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/home" element={<Home />} />
            <Route path="/create-order" element={<CreateOrder />} />
            <Route path="/order/:id" element={<OrderDetail />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/my-reports" element={<MyReports />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/about" element={<About />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/benefits" element={<Benefits />} />
            <Route path="/rules" element={<Rules />} />
            <Route path="/safety" element={<Safety />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/listing-rules" element={<ListingRules />} />
            <Route path="/data-processing" element={<DataProcessing />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/support" element={<Support />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
