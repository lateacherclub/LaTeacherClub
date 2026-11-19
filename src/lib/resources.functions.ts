import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const listResources = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("resources")
    .select("id, title, description, url, kind, levels, skills, created_at, qr_image_url, keep_original_link")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const listLevelFolders = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("level_folders").select("level, drive_url");
  if (error) throw new Error(error.message);
  return data ?? [];
});
