import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Catalogue is members-only: read with the signed-in browser client so RLS (can_view) applies.
async function fetchResources() {
  const { data, error } = await supabase
    .from("resources")
    .select("id, title, description, url, kind, levels, skills, tags, created_at, qr_image_url, keep_original_link")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export const resourcesQuery = queryOptions({ queryKey: ["resources"], queryFn: fetchResources });

export const levelFoldersQuery = queryOptions({
  queryKey: ["level_folders"],
  queryFn: async () => {
    const { data, error } = await supabase.from("level_folders").select("level, drive_url");
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});

export type ResourceRow = Awaited<ReturnType<typeof fetchResources>>[number];
