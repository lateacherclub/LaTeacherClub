import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Acceso administradora · La Teacher Club" },
      { name: "description", content: "Acceso privado para gestionar el catálogo de recursos de La Teacher Club." },
      { property: "og:title", content: "Acceso administradora · La Teacher Club" },
      { property: "og:description", content: "Acceso privado para gestionar el catálogo de recursos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const GOOGLE_G = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}>
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
  </svg>
);

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/admin" });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/admin" },
        });
        if (error) throw error;
        setSent(true);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo completar el acceso");
    } finally {
      setBusy(false);
    }
  }

  async function oauth(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin + "/auth" });
    if (result.error) {
      toast.error("No se pudo iniciar sesión");
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/admin" });
  }

  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <div className="rounded-3xl border border-primary bg-card p-8 shadow-soft">
        <Logo className="mx-auto h-24 w-24" />
        <h1 className="mt-4 text-center text-3xl font-bold">{mode === "signin" ? "Acceso administradora" : "Crear cuenta"}</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          Solo para gestionar el catálogo. Los profes no necesitan cuenta para consultar los recursos.
        </p>
        {sent ? (
          <p className="mt-6 rounded-2xl bg-tag-sage/60 p-4 text-center text-sm">
            Te hemos enviado un email a <strong>{email}</strong>. Ábrelo para confirmar tu cuenta y vuelve a entrar.
          </p>
        ) : (
          <>
            <div className="mt-6 grid gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => oauth("google")}
                className="h-11 border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] hover:bg-[#FFFFFF]/90"
              >
                {GOOGLE_G} Continue with Google
              </Button>
              <Button type="button" variant="outline" className="h-11" onClick={() => oauth("lovable")}>
                <LovableMark /> Continue with Lovable
              </Button>
            </div>
            <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> o con email <span className="h-px flex-1 bg-border" />
            </div>
            <form onSubmit={submit} className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-xl"
                />
              </div>
              <Button type="submit" variant="popPrimary" size="lg" disabled={busy}>
                {mode === "signin" ? "Entrar" : "Crear cuenta"}
              </Button>
            </form>
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="mt-4 w-full text-center text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
            >
              {mode === "signin" ? "¿Aún no tienes cuenta? Créala" : "¿Ya tienes cuenta? Entra"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
