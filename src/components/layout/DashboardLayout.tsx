import { ReactNode, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  Star,
  Building2,
  Grid3X3,
  Users,
  ClipboardList,
  LogOut,
  ChevronLeft,
  Menu,
  Globe,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/lib/auth";
import { useTranslation } from "react-i18next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SidebarProps {
  children: ReactNode;
  userRole: "master" | "salon" | "admin";
  userName?: string;
  userAvatar?: string;
}

type LinkItem = {
  to: string;
  labelKey: string;
  icon: any;
};

const masterLinks: LinkItem[] = [
  { to: "/master/dashboard", labelKey: "workspace.dashboard.nav.dashboard", icon: LayoutDashboard },
  { to: "/master/profile", labelKey: "workspace.dashboard.nav.profile", icon: User },
  { to: "/master/reviews", labelKey: "workspace.dashboard.nav.reviews", icon: Star },
];

const salonLinks: LinkItem[] = [
  { to: "/salon/dashboard", labelKey: "workspace.dashboard.nav.dashboard", icon: LayoutDashboard },
  { to: "/salon/profile", labelKey: "workspace.dashboard.nav.salonProfile", icon: Building2 },
  { to: "/salon/workspaces", labelKey: "workspace.dashboard.nav.workspaces", icon: Grid3X3 },
  { to: "/salon/reviews", labelKey: "workspace.dashboard.nav.reviews", icon: Star },
];

const adminLinks: LinkItem[] = [
  { to: "/admin/dashboard", labelKey: "workspace.dashboard.nav.dashboard", icon: LayoutDashboard },
  { to: "/admin/users", labelKey: "workspace.dashboard.nav.users", icon: Users },
  { to: "/admin/salons", labelKey: "workspace.dashboard.nav.salons", icon: Building2 },
  { to: "/admin/masters", labelKey: "workspace.dashboard.nav.masters", icon: User },
  { to: "/admin/moderation", labelKey: "workspace.dashboard.nav.moderation", icon: ClipboardList },
];

const linksByRole: Record<SidebarProps["userRole"], LinkItem[]> = {
  master: masterLinks,
  salon: salonLinks,
  admin: adminLinks,
};

export function DashboardLayout({ children, userRole, userName, userAvatar }: SidebarProps) {
  const { t, i18n } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const links = useMemo(() => linksByRole[userRole] ?? [], [userRole]);

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const roleLabel =
    userRole === "salon"
      ? t("workspace.roles.salonOwner")
      : userRole === "master"
        ? t("workspace.roles.master")
        : t("workspace.roles.admin");

  const currentLang = (i18n.resolvedLanguage || i18n.language || "ru").split("-")[0];

  const changeLang = async (lng: string) => {
    await i18n.changeLanguage(lng);
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-50 bg-sidebar border-r border-sidebar-border transition-all duration-300",
          collapsed ? "w-16" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div
            className={cn(
              "h-16 flex items-center border-b border-sidebar-border px-4",
              collapsed ? "justify-center" : "justify-between"
            )}
          >
            {!collapsed && (
              <Link to="/" className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
                  <span className="text-primary-foreground font-display font-bold text-lg">B</span>
                </div>
                <span className="font-display text-lg font-semibold text-sidebar-foreground">
                  BeautySpace
                </span>
              </Link>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors"
              aria-label={t("workspace.dashboard.actions.toggleSidebar")}
            >
              <ChevronLeft
                className={cn(
                  "h-5 w-5 text-sidebar-foreground transition-transform",
                  collapsed && "rotate-180"
                )}
              />
            </button>
          </div>

          {/* User */}
          <div className={cn("p-4 border-b border-sidebar-border", collapsed && "flex justify-center")}>
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={userName || t("workspace.dashboard.user.fallbackName")}
                className={cn("rounded-full object-cover", collapsed ? "h-10 w-10" : "h-12 w-12")}
              />
            ) : (
              <div
                className={cn(
                  "rounded-full bg-sidebar-accent flex items-center justify-center",
                  collapsed ? "h-10 w-10" : "h-12 w-12"
                )}
              >
                <User className="h-5 w-5 text-sidebar-foreground" />
              </div>
            )}

            {!collapsed && (
              <div className="mt-2">
                <p className="font-medium text-sidebar-foreground">
                  {userName || t("workspace.dashboard.user.fallbackName")}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{roleLabel}</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                  isActive(link.to)
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                  collapsed && "justify-center"
                )}
              >
                <link.icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="text-sm font-medium">{t(link.labelKey)}</span>}
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-3 border-t border-sidebar-border space-y-2">
            {/* Language switch */}
            <div
              className={cn(
                "w-full flex items-center gap-3",
                collapsed ? "justify-center" : "px-1"
              )}
            >
              <Globe className="h-5 w-5 shrink-0 text-sidebar-foreground" />
              {!collapsed && (
                <Select value={currentLang} onValueChange={changeLang}>
                  <SelectTrigger className="h-9 w-full bg-transparent">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ru">{t("lang.ru")}</SelectItem>
                    <SelectItem value="en">{t("lang.en")}</SelectItem>
                    <SelectItem value="et">{t("lang.et")}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors",
                collapsed && "justify-center"
              )}
            >
              <LogOut className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="text-sm font-medium">{t("auth.logout")}</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden h-14 flex items-center gap-4 px-4 border-b border-border bg-background">
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg hover:bg-accent">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display font-semibold">BeautySpace</span>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
