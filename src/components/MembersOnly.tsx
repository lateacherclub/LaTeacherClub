import type { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Logo } from "@/components/Logo";

/** Signed-in accounts that the admin has not approved yet see a waiting notice instead of the content. */
export function MembersOnly({ children }: { children: ReactNode }) {
  const { isEditor, adminChecked } = useAuth();
  if (!adminChecked) return <div className="py-24 text-center text-muted-foreground">Loading…</div>;
  if (isEditor) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md px-5 py-16 text-center">
      <Logo className="mx-auto h-24 w-24" />
      <h1 className="mt-4 text-2xl font-bold">Waiting for approval</h1>
      <p className="mt-2 text-muted-foreground">
        Your account is registered. The La Teacher Club admin will authorise your access soon.
      </p>
    </div>
  );
}
