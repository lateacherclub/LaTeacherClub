import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { acceptInvite } from "@/lib/teachers.functions";

export const Route = createFileRoute("/accept-invite")({
  head: () => ({
    meta: [
      { title: "Join La Teacher Club" },
      { name: "description", content: "Accept your invitation to La Teacher Club and choose your password." },
      { property: "og:title", content: "Join La Teacher Club" },
      { property: "og:description", content: "Accept your invitation and choose your password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AcceptInvite,
});

function AcceptInvite() {
  const navigate = useNavigate();
  const accept = useServerFn(acceptInvite);
  const [email, setEmail] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s) setEmail(s.user.email ?? "");
    });
    supabase.auth.getSession().then(({ data: d }) => {
      if (d.session) setEmail(d.session.user.email ?? "");
      setTimeout(() => setChecked(true), 800);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { toast.error("Passwords don't match"); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      await accept();
      setDone(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your password");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <div className="rounded-3xl border border-primary bg-card p-8 shadow-soft">
        <Logo className="mx-auto h-24 w-24" />
        <p className="mt-3 text-center font-serif italic text-muted-foreground">English Teachers Collective</p>
        <h1 className="mt-2 text-center text-3xl font-bold">Join La Teacher Club</h1>
        {done ? (
          <div className="mt-6 grid gap-4 text-center">
            <p className="rounded-2xl bg-tag-sage/60 p-4 text-sm">
              You&apos;re registered! The admin will authorise your access shortly.
            </p>
            <Button variant="popPrimary" onClick={() => navigate({ to: "/resources" })}>Go to the platform</Button>
          </div>
        ) : email === null ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {checked ? "This invitation link is invalid or has expired. Ask the admin to send a new one." : "Checking your invitation…"}
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <p className="text-center text-sm text-muted-foreground">
              You&apos;ve been invited as <strong>{email}</strong>. Choose your password to accept.
            </p>
            <div className="grid gap-1.5">
              <Label htmlFor="pw">Password</Label>
              <Input id="pw" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pw2">Repeat password</Label>
              <Input id="pw2" type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-11 rounded-xl" />
            </div>
            <Button type="submit" variant="popPrimary" size="lg" disabled={busy}>Accept invitation</Button>
          </form>
        )}
      </div>
    </div>
  );
}
