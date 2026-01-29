import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Seo } from '@/components/seo/Seo';

import { toast } from "@/hooks/use-toast";
import { apiLogin } from "@/api/auth";
import { setAuth, getDashboardPathByRole } from "@/lib/auth";

export default function Login() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { token, user } = await apiLogin(email, password);
      setAuth(token, user);

      toast({ title: t('auth.login.toast.successTitle') });
      navigate(getDashboardPathByRole(user.role), { replace: true });
    } catch (err: any) {
      toast({
        title: t('auth.login.toast.errorTitle'),
        description: err?.message || t('auth.login.toast.errorDesc'),
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Seo title={t('seo.login.title')} description={t('seo.login.description')} />
      <div className="min-h-screen flex">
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
              <h1 className="font-display text-3xl font-bold text-foreground">{t('auth.login.title')}</h1>
              <p className="text-muted-foreground mt-2">{t('auth.login.subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">{t('auth.fields.password.label')}</Label>
                  <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                    {t('auth.login.forgotLink')}
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder={t('auth.fields.password.placeholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg">
                {t('auth.login.submit')}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              {t('auth.login.noAccount')}{' '}
              <Link to="/register" className="text-primary font-medium hover:underline">
                {t('auth.login.registerLink')}
              </Link>
            </p>
          </div>
        </div>

        <div className="hidden lg:block lg:w-1/2 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-primary" />
          <img
            src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200"
            alt={t('auth.login.heroAlt')}
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay"
          />
          <div className="absolute inset-0 flex items-center justify-center p-12">
            <div className="text-center text-primary-foreground">
              <h2 className="font-display text-4xl font-bold mb-4">{t('auth.login.heroTitle')}</h2>
              <p className="text-lg text-primary-foreground/80 max-w-md">{t('auth.login.heroSubtitle')}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
