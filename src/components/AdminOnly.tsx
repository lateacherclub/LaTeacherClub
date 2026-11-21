import type { ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LogOut, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export function AdminOnly({ children }: { children: ReactNode }) {
  const { isEditor, adminChecked, session } = useAuth();
  const navigate = useNavigate();
  if (!adminChecked) return <p className="py-20 text-center text-muted-foreground">Loading…</p>;
  if (isEditor) return <>{children}</>;
  return (
    <div className="mx-auto max-w-lg px-5 py-20 text-center">
      <ShieldAlert className="mx-auto h-10 w-10 text-primary" />
      <h1 className="mt-4 text-3xl font-bold">No editing access</h1>
      <p className="mt-2 text-muted-foreground">You&apos;re signed in as {session?.user.email}, but this account can&apos;t add resources.</p>
      <Button
        variant="outline"
        className="mt-6"
        onClick={async () => {
          await supabase.auth.signOut();
          navigate({ to: "/" });
        }}
      >
        <LogOut /> Sign out
      </Button>
    </div>
  );
}
