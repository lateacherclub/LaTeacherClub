import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function assertAdmin(supabase: any, userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Only the admin can manage teachers");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export type MemberStatus = "invited" | "pending" | "active" | "revoked";

export const listTeachers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await assertAdmin(context.supabase, context.userId);
    const { data, error } = await admin
      .from("members")
      .select("user_id, email, status, invited_at, accepted_at, approved_at")
      .order("invited_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((m) => ({ ...m, status: m.status as MemberStatus }));
  });

const inviteInput = z.object({ email: z.string().trim().toLowerCase().email().max(255), origin: z.string().url().max(200) });

export const inviteTeacher = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => inviteInput.parse(i))
  .handler(async ({ data, context }) => {
    const admin = await assertAdmin(context.supabase, context.userId);
    const res = await admin.auth.admin.inviteUserByEmail(data.email, { redirectTo: `${data.origin}/accept-invite` });
    if (res.error) throw new Error(res.error.message);
    const id = res.data.user.id;
    const { error } = await admin
      .from("members")
      .upsert({ user_id: id, email: data.email, status: "invited", invited_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return { id };
  });

/** Called by the invited teacher after choosing their password. */
export const acceptInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("members")
      .update({ status: "pending", accepted_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .eq("status", "invited");
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setTeacherAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid(), allow: z.boolean() }).parse(i))
  .handler(async ({ data, context }) => {
    const admin = await assertAdmin(context.supabase, context.userId);
    if (data.allow) {
      const { error } = await admin.from("user_roles").upsert({ user_id: data.id, role: "teacher" }, { onConflict: "user_id,role" });
      if (error) throw new Error(error.message);
      await admin.from("members").update({ status: "active", approved_at: new Date().toISOString() }).eq("user_id", data.id);
    } else {
      const { error } = await admin.from("user_roles").delete().eq("user_id", data.id).eq("role", "teacher");
      if (error) throw new Error(error.message);
      await admin.from("members").update({ status: "revoked" }).eq("user_id", data.id);
    }
    return { ok: true };
  });
