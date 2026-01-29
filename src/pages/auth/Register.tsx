import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, Scissors, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Seo } from '@/components/seo/Seo';

import { toast } from "@/hooks/use-toast";
import { apiRegister } from "@/api/auth";
import { setAuth, getDashboardPathByRole } from "@/lib/auth";

type UserRole = 'master' | 'salon';

export default function Register() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('master');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const backendRole = role === "salon" ? "salon" : "master";
      const { token, user } = await apiRegister(email, password, backendRole);

      setAuth(token, user);
      toast({ title: t('auth.register.toast.successTitle') });
      navigate(getDashboardPathByRole(user.role), { replace: true });
    } catch (err: any) {
      toast({
        title: t('auth.register.toast.errorTitle'),
        description: err?.message || t('auth.register.toast.errorDesc'),
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Seo title={t('seo.register.title')} description={t('seo.register.description')} />
      <div className="min-h-screen flex">
        <div className="hidden lg:block lg:w-1/2 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-primary" />
          <img
            src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200"
            alt={t('auth.register.heroAlt')}
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay"
          />
          <div className="absolute inset-0 flex items-center justify-center p-12">
            <div className="text-center text-primary-foreground">
              <h2 className="font-display text-4xl font-bold mb-4">{t('auth.register.heroTitle')}</h2>
              <p className="text-lg text-primary-foreground/80 max-w-md">{t('auth.register.heroSubtitle')}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-md space-y-8">
            <div className="text-center">
              <Link to="/" className="inline-flex items-center gap-2">
                <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center">
                  <span className="text-primary-foreground font-display font-bold text-xl">B</span>
                </div>
                <span className="font-display text-2xl font-semibold text-foreground">BeautySpace</span>
              </Link>
            </div>

            <div className="text-center">
              <h1 className="font-display text-3xl font-bold text-foreground">{t('auth.register.title')}</h1>
              <p className="text-muted-foreground mt-2">{t('auth.register.subtitle')}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('master')}
                className={cn(
                  'p-4 rounded-xl border-2 text-center transition-all',
                  role === 'master' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                )}
              >
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Scissors className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium text-foreground">{t('auth.roles.master.title')}</h3>
                <p className="text-xs text-muted-foreground mt-1">{t('auth.roles.master.subtitle')}</p>
              </button>

              <button
                type="button"
                onClick={() => setRole('salon')}
                className={cn(
                  'p-4 rounded-xl border-2 text-center transition-all',
                  role === 'salon' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                )}
              >
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium text-foreground">{t('auth.roles.salon.title')}</h3>
                <p className="text-xs text-muted-foreground mt-1">{t('auth.roles.salon.subtitle')}</p>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">{t('auth.fields.name.label')}</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder={t('auth.fields.name.placeholder')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.fields.email.label')}</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder={t('auth.fields.email.placeholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.fields.password.label')}</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder={t('auth.fields.password.min8Placeholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                    minLength={8}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg">
                {t('auth.register.submit')}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              {t('auth.register.haveAccount')}{' '}
              <Link to="/login" className="text-primary font-medium hover:underline">
                {t('auth.register.loginLink')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
