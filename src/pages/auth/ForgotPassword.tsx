import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from 'react-i18next';

import { toast } from '@/hooks/use-toast';
import { apiPasswordResetRequest } from '@/api/auth';

export default function ForgotPassword() {
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [resetUrl, setResetUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await apiPasswordResetRequest(email);
      setResetUrl(res.reset_url || '');
      setSubmitted(true);
      toast({
        title: t('auth.forgot.toast.doneTitle'),
        description: res.message || t('auth.forgot.toast.doneDescFallback'),
      });
    } catch (err: any) {
      toast({
        title: t('common.error'),
        description: err?.message || t('auth.forgot.toast.errorDesc'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-secondary/30">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-2xl p-8 shadow-elevated space-y-6">
          {/* Logo */}
          <div className="text-center">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-xl">B</span>
              </div>
              <span className="font-display text-2xl font-semibold text-foreground">BeautySpace</span>
            </Link>
          </div>

          {!submitted ? (
            <>
              <div className="text-center">
                <h1 className="font-display text-2xl font-bold text-foreground">
                  {t('auth.forgot.title')}
                </h1>
                <p className="text-muted-foreground mt-2 text-sm">
                  {t('auth.forgot.subtitle')}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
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

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? t('common.sending') : t('auth.forgot.submit')}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </form>
            </>
          ) : (
            <>
              <div className="text-center py-4">
                <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="font-display text-xl font-bold text-foreground mb-2">
                  {t('auth.forgot.success.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {t('auth.forgot.success.sentTo')}{' '}
                  <span className="font-medium text-foreground">{email}</span>
                </p>

                {resetUrl ? (
                  <div className="mt-4 text-sm">
                    <p className="text-muted-foreground">
                      {t('auth.forgot.success.devHint')}
                    </p>
                    <a className="text-primary hover:underline break-all" href={resetUrl}>
                      {resetUrl}
                    </a>
                  </div>
                ) : null}
              </div>
            </>
          )}

          <div className="text-center pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              {t('auth.backToLogin')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
