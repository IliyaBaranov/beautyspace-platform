import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  UserCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher';
import { cn } from '@/lib/utils';
import { UserRole } from '@/types';
import { getUser, logout, getDashboardPathByRole } from '@/lib/auth';

interface HeaderProps {
  userRole?: UserRole;
  userName?: string;
  userAvatar?: string;
}

const publicLinks = [
  { to: '/', labelKey: 'nav.home' },
  { to: '/catalog', labelKey: 'nav.catalog' },
  { to: '/salons', labelKey: 'nav.salons' },
  { to: '/masters', labelKey: 'nav.masters' },
];

// Профильные страницы (если у тебя другие пути — поменяй здесь)
const profileLinks: Record<Exclude<UserRole, 'guest'>, string> = {
  master: '/master/profile',
  salon: '/salon/profile',
  admin: '/admin/profile',
};

export function Header({ userRole = 'guest', userName, userAvatar }: HeaderProps) {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Берем актуального пользователя из localStorage (после логина)
  const authUser = getUser();
  const isLoggedIn = !!authUser;

  const isActive = (path: string) => location.pathname === path;

  const handleGoToDashboard = () => {
    if (!authUser) return;
    navigate(getDashboardPathByRole(authUser.role), { replace: false });
  };

  const handleGoToProfile = () => {
    if (!authUser) return;

    const role = authUser.role as Exclude<UserRole, 'guest'>;
    const to = profileLinks[role] || getDashboardPathByRole(authUser.role);

    navigate(to, { replace: false });
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayName =
    authUser?.displayName ||
    userName ||
    authUser?.email ||
    (userRole === 'guest' ? t('auth.guest') : t('auth.profile'));

  const avatarUrl = authUser?.avatarUrl || userAvatar;

  return (
    <header className="sticky top-0 z-50 glass border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <span className="text-primary-foreground font-display font-bold text-lg">B</span>
            </div>
            <span className="font-display text-xl font-semibold text-foreground">
              {t('app.name')}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {publicLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive(link.to)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
              >
                {t(link.labelKey)}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />

            {userRole === 'guest' && !isLoggedIn ? (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost">{t('auth.login_button')}</Button>
                </Link>
                <Link to="/register">
                  <Button>{t('auth.register_button')}</Button>
                </Link>
              </div>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={displayName}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <span className="text-sm font-medium">{displayName}</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem className="cursor-pointer" onClick={handleGoToDashboard}>
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    {t('auth.dashboard')}
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem className="text-destructive cursor-pointer" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    {t('auth.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-muted-foreground"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-2">
              <div className="px-4">
                <LanguageSwitcher className="w-full justify-start" />
              </div>

              {publicLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                    isActive(link.to)
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                >
                  {t(link.labelKey)}
                </Link>
              ))}

              <div className="h-px bg-border my-2" />

              {!isLoggedIn ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent"
                  >
                    {t('auth.login')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 rounded-lg text-sm font-medium bg-primary text-primary-foreground text-center"
                  >
                    {t('auth.register')}
                  </Link>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleGoToProfile();
                    }}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent flex items-center gap-2"
                  >
                    <UserCircle className="h-4 w-4" />
                    {t('auth.profile')}
                  </button>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleGoToDashboard();
                    }}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent flex items-center gap-2"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    {t('auth.dashboard')}
                  </button>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    {t('auth.logout')}
                  </button>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
