import { supabase } from "@/integrations/supabase/client";

const KEY = "ltc-remember";
const TAB = "ltc-session-alive";

/** Call after a successful log in. */
export function setRememberMe(remember: boolean) {
  localStorage.setItem(KEY, remember ? "1" : "0");
  sessionStorage.setItem(TAB, "1");
}

/** When "Remember me" was off, sign out once the browser has been closed. */
export function forgetIfNotRemembered() {
  if (localStorage.getItem(KEY) === "0" && !sessionStorage.getItem(TAB)) {
    localStorage.removeItem(KEY);
    void supabase.auth.signOut();
  }
  sessionStorage.setItem(TAB, "1");
}
