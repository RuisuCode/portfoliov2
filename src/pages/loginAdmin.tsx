import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from 'react-i18next'
import { supabase } from "../../utils/supabase";
import { fetchAuthSession } from "../lib/authSession";
import { AUTH_SESSION_KEY } from "../query/authKeys";

function LoginBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(90, 24, 154, 0.22), transparent 58%)",
        }}
      />
      <div className="absolute -left-40 top-1/4 h-80 w-80 rounded-full bg-[#6f2dbd]/15 blur-[100px]" />
      <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#5a189a]/15 blur-[110px]" />
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-[#111111]/20 to-[#111111]/70" />
    </div>
  );
}

export default function LoginAdmin() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const sessionQuery = useQuery({
    queryKey: AUTH_SESSION_KEY,
    queryFn: fetchAuthSession,
    staleTime: Infinity,
  });

  const loginMutation = useMutation({
    mutationFn: async (creds: { email: string; password: string }) => {
      const { data, error } = await supabase.auth.signInWithPassword(creds);
      if (error) throw error;
      return data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_SESSION_KEY });
      toast.success(t('sesionIniciada', 'Sesión iniciada'));
      navigate("/admin", { replace: true });
    },
    onError: (err: Error) => {
      toast.error(err.message || t('noSePudoIniciarSesion', 'No se pudo iniciar sesión'));
    },
  });

  if (sessionQuery.isPending) {
    return (
      <div className="relative min-h-dvh overflow-hidden bg-[#111111]">
        <LoginBackdrop />
        <div className="relative z-10 flex min-h-dvh items-center justify-center">
          <div
            role="status"
            aria-label={t('entrando', 'Entrando…')}
            className="h-10 w-10 animate-spin rounded-full border-2 border-[#a855f7]/25 border-t-[#c4b5fd]"
          />
        </div>
      </div>
    );
  }

  if (sessionQuery.data) {
    return <Navigate to="/admin" replace />;
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !password) {
      toast.error(t('completaEmailYContrasena', 'Completa email y contraseña'));
      return;
    }
    loginMutation.mutate({ email: trimmed, password });
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#111111] px-4 py-8 font-sans text-white selection:bg-[#240046] selection:text-white sm:py-10">
      <LoginBackdrop />

      <button
        type="button"
        aria-label={t('cambiarIdioma', 'Cambiar idioma')}
        onClick={() =>
          void i18n.changeLanguage(
            i18n.resolvedLanguage === "es" ? "en" : "es",
          )
        }
        className="absolute right-4 top-4 z-20 inline-flex h-10 min-w-11 items-center justify-center rounded-lg border border-white/10 bg-[#111111]/40 px-3 text-xs font-semibold text-white/80 backdrop-blur-xl transition-colors hover:bg-white/10 hover:text-white"
      >
        {i18n.resolvedLanguage === "es" ? "EN" : "ES"}
      </button>

      <main className="relative z-10 flex w-full flex-col items-center">
        <div className="mb-5 text-center">
          <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#c4b5fd]/75">
            {t('portfolioAdmin', 'Portfolio Admin')}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {t('admin', 'Admin')}
          </h1>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-white/55 sm:text-sm">
            {t('iniciaSesionParaGestionarElPortfolio', 'Inicia sesión para gestionar el portfolio')}
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-6"
        >
          <div className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-[#a855f7]/70 to-transparent" />

          <div className="mb-4 flex items-start gap-3 border-b border-white/8 pb-4">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#c4b5fd]/15 bg-[#5a189a]/15 text-[#d8b4fe]">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white/90">
                {t('credencialesDeAcceso', 'Credenciales de acceso')}
              </h2>
              <p className="mt-1 text-xs leading-5 text-white/45">
                {t('instruccionesDeAcceso', 'Introduce el correo y la contraseña de tu cuenta administradora.')}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5 text-sm">
              <label htmlFor="admin-email" className="block font-medium text-white/75">
                {t('email', 'Email')}
              </label>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b0b0d]/75 py-2.5 pl-11 pr-4 text-white outline-none transition placeholder:text-white/30 focus:border-[#a855f7]/60 focus:ring-4 focus:ring-[#5a189a]/20"
                  placeholder={t('emailPlaceholder', 'admin@ejemplo.com')}
                />
              </span>
            </div>
            <div className="space-y-1.5 text-sm">
              <label htmlFor="admin-password" className="block font-medium text-white/75">
                {t('contrasena', 'Contraseña')}
              </label>
              <span className="relative block">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-describedby="admin-password-hint"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0b0d]/75 py-2.5 pl-11 pr-12 text-white outline-none transition focus:border-[#a855f7]/60 focus:ring-4 focus:ring-[#5a189a]/20"
                />
                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? t('ocultarContrasena', 'Ocultar contraseña')
                      : t('mostrarContrasena', 'Mostrar contraseña')
                  }
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-white/40 transition hover:bg-white/5 hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c4b5fd]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </span>
              <p id="admin-password-hint" className="text-[11px] leading-4 text-white/40">
                {t('contrasenaEsSensibleMayusculas', 'La contraseña distingue mayúsculas y minúsculas.')}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#5a189a] to-[#6f2dbd] py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-950/30 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c4b5fd] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loginMutation.isPending ? t('entrando', 'Entrando…') : t('entrar', 'Entrar')}
            {loginMutation.isPending ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.025] px-4 py-2.5 text-sm text-white/50 transition hover:border-[#c4b5fd]/25 hover:bg-white/[0.06] hover:text-white/85"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            {t('volverAlSitio', 'Volver al sitio')}
          </Link>
        </div>
      </main>
    </div>
  );
}
