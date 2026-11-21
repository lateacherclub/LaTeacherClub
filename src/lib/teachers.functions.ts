import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function assertAdmin(supabase: any, userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Only the admin can manage teachers");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const listTeachers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await assertAdmin(context.supabase, context.userId);
    const { data: roles, error } = await admin.from("user_roles").select("user_id").eq("role", "teacher");
    if (error) throw new Error(error.message);
    const out: { id: string; email: string }[] = [];
    for (const r of roles ?? []) {
      const { data } = await admin.auth.admin.getUserById(r.user_id);
      out.push({ id: r.user_id, email: data.user?.email ?? "(unknown)" });
    }
    return out;
  });

export const addTeacher = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ email: z.string().trim().email(), password: z.string().min(8).max(72) }).parse(i))
  .handler(async ({ data, context }) => {
    const admin = await assertAdmin(context.supabase, context.userId);
    const created = await admin.auth.admin.createUser({ email: data.email, password: data.password, email_confirm: true });
    if (created.error) throw new Error(created.error.message);
    const id = created.data.user.id;
    const { error } = await admin.from("user_roles").insert({ user_id: id, role: "teacher" });
    if (error) throw new Error(error.message);
    return { id };
  });

export const removeTeacher = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    const admin = await assertAdmin(context.supabase, context.userId);
    const { error } = await admin.from("user_roles").delete().eq("user_id", data.id).eq("role", "teacher");
    if (error) throw new Error(error.message);
    return { ok: true };
  });
