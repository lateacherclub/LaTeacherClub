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
    const redirectTo = `${data.origin}/accept-invite`;
    // Generate the secure invitation link without sending an automatic email (the admin sends it from Gmail).
    let res = await admin.auth.admin.generateLink({ type: "invite", email: data.email, options: { redirectTo } });
    if (res.error) {
      // Already invited before: issue a fresh one-time link for the same address.
      const { data: existing } = await admin.from("members").select("status").eq("email", data.email).maybeSingle();
      if (!existing || existing.status !== "invited") throw new Error(res.error.message);
      res = await admin.auth.admin.generateLink({ type: "magiclink", email: data.email, options: { redirectTo } });
      if (res.error) throw new Error(res.error.message);
    }
    const id = res.data.user.id;
    const link = res.data.properties.action_link;
    const { error } = await admin
      .from("members")
      .upsert({ user_id: id, email: data.email, status: "invited", invited_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return { id, link };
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

async function assertNotAdminTarget(admin: any, targetId: string, selfId: string) {
  if (targetId === selfId) throw new Error("You cannot change your own access");
  const { data, error } = await admin.from("user_roles").select("role").eq("user_id", targetId).eq("role", "admin").maybeSingle();
  if (error) throw new Error(error.message);
  if (data) throw new Error("The admin account cannot be changed here");
}

/** Delete only an unaccepted invitation, invalidating its outstanding authentication links. */
export const cancelTeacherInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    const admin = await assertAdmin(context.supabase, context.userId);
    await assertNotAdminTarget(admin, data.id, context.userId);
    const { data: member, error } = await admin.from("members")
      .select("status, accepted_at").eq("user_id", data.id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!member || member.status !== "invited" || member.accepted_at) {
      throw new Error("Only unaccepted invitations can be cancelled. Refresh the teacher list.");
    }
    const account = await admin.auth.admin.getUserById(data.id);
    if (account.error) throw new Error(account.error.message);
    if (account.data.user.email_confirmed_at) {
      throw new Error("This teacher has already opened the invitation. Refresh the teacher list and manage their access instead.");
    }
    // Removing the unaccepted auth account invalidates every previously generated link.
    const removed = await admin.auth.admin.deleteUser(data.id);
    if (removed.error) throw new Error(removed.error.message);
    const cleanup = await admin.from("members").delete().eq("user_id", data.id);
    if (cleanup.error) throw new Error(cleanup.error.message);
    return { ok: true };
  });

/** Authorise (allow=true) or revoke (allow=false). Revoking removes the teacher role and blocks sign-in. */
export const setTeacherAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid(), allow: z.boolean() }).parse(i))
  .handler(async ({ data, context }) => {
    const admin = await assertAdmin(context.supabase, context.userId);
    await assertNotAdminTarget(admin, data.id, context.userId);
    if (data.allow) {
      const unban = await admin.auth.admin.updateUserById(data.id, { ban_duration: "none" });
      if (unban.error) throw new Error(unban.error.message);
      const { error } = await admin.from("user_roles").upsert({ user_id: data.id, role: "teacher" }, { onConflict: "user_id,role" });
      if (error) throw new Error(error.message);
      const member = await admin.from("members").update({ status: "active", approved_at: new Date().toISOString() }).eq("user_id", data.id);
      if (member.error) throw new Error(member.error.message);
    } else {
      const { error } = await admin.from("user_roles").delete().eq("user_id", data.id).eq("role", "teacher");
      if (error) throw new Error(error.message);
      // Block sign-in and session refresh until the admin authorises again.
      const ban = await admin.auth.admin.updateUserById(data.id, { ban_duration: "876000h" });
      if (ban.error) throw new Error(ban.error.message);
      const member = await admin.from("members").update({ status: "revoked" }).eq("user_id", data.id);
      if (member.error) throw new Error(member.error.message);
    }
    return { ok: true };
  });

