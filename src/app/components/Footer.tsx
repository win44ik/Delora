import type { AppProps, Page } from "../types";
import { BRAND } from "../constants";
import logo from "../../assets/logo.png";
import footerStripe from "../../assets/footer-stripe.png";
import { useLang } from "../i18n";

export default function Footer({ onNavigate }: Pick<AppProps, "onNavigate">) {
  const { t } = useLang();
  const nav = (page: Page) => onNavigate(page);

  return (
    <footer style={{ backgroundColor: "#FFFFFF", color: "#0F172A", borderTop: "1px solid #D8DEE9" }} className="mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <img src={logo} alt={BRAND} className="w-9 h-9 object-contain" />
              <div>
                <div style={{ fontFamily: "'Manrope', sans-serif", color: "#164884", fontSize: "1.05rem", fontWeight: 700 }}>
                  {BRAND}
                </div>
                <div style={{ fontSize: "0.5rem", letterSpacing: "0.1em", color: "#64748B" }}>
                  {t("slogan")}
                </div>
              </div>
            </div>
            <p style={{ fontSize: "0.78rem", lineHeight: 1.7, maxWidth: 260, color: "#475569" }}>{t("footerDesc")}</p>
            <div className="mt-4 md:hidden w-full">
              <img
                src={footerStripe}
                alt=""
                style={{ width: "100%", height: 10, objectFit: "fill", display: "block" }}
              />
            </div>
          </div>

          <div>
            <p style={{ fontSize: "0.72rem", fontWeight: 600, color: "#164884", letterSpacing: "0.08em", marginBottom: 12 }}>
              {t("footerAboutCol")}
            </p>
            <ul className="space-y-2 text-sm" style={{ color: "#0F172A" }}>
              <li><button type="button" onClick={() => nav("about")} className="hover:underline">{t("aboutUs")}</button></li>
              <li><button type="button" onClick={() => nav("how-it-works")} className="hover:underline">{t("howItWorks")}</button></li>
              <li><button type="button" onClick={() => nav("benefits")} className="hover:underline">{t("benefits")}</button></li>
            </ul>
          </div>

          <div>
            <p style={{ fontSize: "0.72rem", fontWeight: 600, color: "#164884", letterSpacing: "0.08em", marginBottom: 12 }}>
              {t("footerHelpCol")}
            </p>
            <ul className="space-y-2 text-sm" style={{ color: "#0F172A" }}>
              <li><button type="button" onClick={() => nav("faq")} className="hover:underline">{t("faq")}</button></li>
              <li><button type="button" onClick={() => nav("support")} className="hover:underline">{t("support")}</button></li>
              <li><button type="button" onClick={() => nav("rules")} className="hover:underline">{t("rules")}</button></li>
              <li><button type="button" onClick={() => nav("safety")} className="hover:underline">{t("safety")}</button></li>
            </ul>
          </div>

          <div>
            <p style={{ fontSize: "0.72rem", fontWeight: 600, color: "#164884", letterSpacing: "0.08em", marginBottom: 12 }}>
              {t("footerLegalCol")}
            </p>
            <ul className="space-y-2 text-sm" style={{ color: "#0F172A" }}>
              <li><button type="button" onClick={() => nav("privacy")} className="hover:underline">{t("privacy")}</button></li>
              <li><button type="button" onClick={() => nav("terms")} className="hover:underline">{t("terms")}</button></li>
              <li><button type="button" onClick={() => nav("listing-rules")} className="hover:underline">{t("listingRules")}</button></li>
              <li><button type="button" onClick={() => nav("data-processing")} className="hover:underline">{t("dataProcessing")}</button></li>
            </ul>
          </div>
        </div>

        <div className="hidden md:block mt-8">
          <img src={footerStripe} alt="" style={{ width: "100%", height: "auto", display: "block" }} />
        </div>

        <div className="mt-10 pt-6 border-t text-center" style={{ fontSize: "0.75rem", color: "#64748B", borderColor: "#E2E8F0" }}>
          {t("footerCopy")}
        </div>
      </div>
    </footer>
  );
}
