import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export function canManageClubPost(userId: string | undefined, authorId: string, isAdmin: boolean) {
  return Boolean(userId) && (isAdmin || userId === authorId);
}
export const announcementsQuery = queryOptions({
  queryKey: ["club", "announcements"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("club_announcements")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});
export const requestsQuery = queryOptions({
  queryKey: ["club", "requests"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("resource_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});
export const repliesQuery = (requestId: string) =>
  queryOptions({
    queryKey: ["club", "replies", requestId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("request_replies")
        .select("*")
        .eq("request_id", requestId)
        .order("created_at");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
export type Announcement = Database["public"]["Tables"]["club_announcements"]["Row"];
export type ResourceRequest = Database["public"]["Tables"]["resource_requests"]["Row"];
