import { Link } from "react-router-dom";
import { Instagram, Send, Mail, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-secondary/50 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-lg">B</span>
              </div>
              <span className="font-display text-xl font-semibold text-foreground">BeautySpace</span>
            </Link>

            <p className="text-sm text-muted-foreground">{t("footer.tagline")}</p>

            <div className="flex gap-3">
              <a href="#" className="p-2 rounded-lg bg-accent hover:bg-primary/10 transition-colors" aria-label="Instagram">
                <Instagram className="h-5 w-5 text-foreground" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-accent hover:bg-primary/10 transition-colors" aria-label="Telegram">
                <Send className="h-5 w-5 text-foreground" />
              </a>
            </div>
          </div>

          {/* For Masters */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-foreground">{t("footer.forMasters.title")}</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/catalog" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t("footer.forMasters.findWorkspace")}
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t("footer.forMasters.createProfile")}
                </Link>
              </li>
              <li>
                <Link to="/salons" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t("footer.forMasters.allSalons")}
                </Link>
              </li>
            </ul>
          </div>

          {/* For Salon Owners */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-foreground">{t("footer.forOwners.title")}</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/register" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t("footer.forOwners.listSalon")}
                </Link>
              </li>
              <li>
                <Link to="/masters" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t("footer.forOwners.findMaster")}
                </Link>
              </li>
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t("footer.forOwners.pricing")}
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-foreground">{t("footer.contacts.title")}</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a
                  href="mailto:hello@beautyspace.ru"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  hello@beautyspace.ru
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a
                  href="tel:+78001234567"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  8 800 123-45-67
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">{t("footer.copyright")}</p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              {t("footer.privacy")}
            </a>
            <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              {t("footer.terms")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
