import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { forgetIfNotRemembered } from "@/lib/remember-me";

type AuthState = { session: Session | null; ready: boolean; isAdmin: boolean; isEditor: boolean; adminChecked: boolean };
const AuthContext = createContext<AuthState>({ session: null, ready: false, isAdmin: false, isEditor: false, adminChecked: false });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    forgetIfNotRemembered();
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries({ queryKey: ["is-admin"] });
    });
    supabase.auth.getSession().then(({ data: d }) => {
      setSession(d.session);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  const userId = session?.user.id;
  const admin = useQuery({
    queryKey: ["is-admin", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId!)
        .in("role", ["admin", "teacher"]);
      if (error) throw error;
      return { admin: data.some((r) => r.role === "admin"), editor: data.length > 0 };
    },
  });

  return (
    <AuthContext.Provider
      value={{
        session,
        ready,
        isAdmin: !!userId && admin.data?.admin === true,
        isEditor: !!userId && admin.data?.editor === true,
        adminChecked: !userId ? ready : admin.isFetched,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
