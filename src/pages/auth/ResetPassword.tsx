import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle, Lock, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { apiPasswordResetConfirm } from "@/api/auth";

export default function ResetPassword() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const token = useMemo(() => (params.get("token") || "").trim(), [params]);
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      toast({
        title: t("common.error"),
        description: t("auth.reset.errors.missingToken"),
        variant: "destructive",
      });
      return;
    }
    if (password.length < 6) {
      toast({
        title: t("common.error"),
        description: t("auth.reset.errors.min6"),
        variant: "destructive",
      });
      return;
    }
    if (password !== password2) {
      toast({
        title: t("common.error"),
        description: t("auth.reset.errors.notMatch"),
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await apiPasswordResetConfirm(token, password);
      setDone(true);
      toast({ title: t("auth.reset.toast.doneTitle"), description: t("auth.reset.toast.doneDesc") });
    } catch (err: any) {
      toast({
        title: t("common.error"),
        description: err?.message || t("auth.reset.toast.errorDesc"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-secondary/30">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-2xl p-8 shadow-elevated space-y-6">
          <div className="text-center">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-xl">B</span>
              </div>
              <span className="font-display text-2xl font-semibold text-foreground">BeautySpace</span>
            </Link>
          </div>

          {!done ? (
            <>
              <div className="text-center">
                <h1 className="font-display text-2xl font-bold text-foreground">{t("auth.reset.title")}</h1>
                <p className="text-muted-foreground mt-2 text-sm">{t("auth.reset.subtitle")}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="password">{t("auth.reset.fields.newPassword")}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder={t("auth.fields.password.placeholder")}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password2">{t("auth.reset.fields.repeatPassword")}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="password2"
                      type="password"
                      placeholder={t("auth.fields.password.placeholder")}
                      value={password2}
                      onChange={(e) => setPassword2(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? t("common.saving") : t("auth.reset.submit")}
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
                <h2 className="font-display text-xl font-bold text-foreground mb-2">{t("auth.reset.success.title")}</h2>
                <p className="text-muted-foreground text-sm">{t("auth.reset.success.subtitle")}</p>

                <div className="mt-6">
                  <Button onClick={() => navigate("/login")} className="w-full" size="lg">
                    {t("auth.reset.success.toLogin")}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            </>
          )}

          <div className="text-center pt-2">
            <Link to="/login" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
              <ArrowLeft className="h-4 w-4" />
              {t("auth.backToLogin")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
