import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const key of ["select", "eq", "delete", "upsert", "update"]) chain[key] = vi.fn();
  return { chain, from: vi.fn(), rpc: vi.fn(), updateUser: vi.fn(), maybeSingle: vi.fn(), getUser: vi.fn(), deleteUser: vi.fn() };
});
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder, handler: (fn: unknown) => fn };
  return builder;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.from, auth: { admin: { updateUserById: mocks.updateUser, getUserById: mocks.getUser, deleteUser: mocks.deleteUser } } } }));
import { cancelTeacherInvitation, setTeacherAccess } from "./teachers.functions";
const target = "53d1aa85-a926-44d1-b020-407eaf8c6e75";
const actor = "fab2a06f-58d3-41a9-a59a-46b919508973";
const run = setTeacherAccess as unknown as (input: { data: { id: string; allow: boolean }; context: { userId: string; supabase: { rpc: typeof mocks.rpc } } }) => Promise<unknown>;
const execute = (allow: boolean, id = target) => run({ data: { id, allow }, context: { userId: actor, supabase: { rpc: mocks.rpc } } });
const cancel = cancelTeacherInvitation as unknown as (input: { data: { id: string }; context: { userId: string; supabase: { rpc: typeof mocks.rpc } } }) => Promise<unknown>;
const cancelInvite = (id = target) => cancel({ data: { id }, context: { userId: actor, supabase: { rpc: mocks.rpc } } });
beforeEach(() => {
  vi.clearAllMocks();
  const result = { ...mocks.chain, maybeSingle: mocks.maybeSingle, then: (resolve: (value: unknown) => void) => resolve({ error: null }) };
  for (const fn of Object.values(mocks.chain)) fn.mockReturnValue(result);
  mocks.from.mockReturnValue(result);
  mocks.rpc.mockResolvedValue({ data: true });
  mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
  mocks.updateUser.mockResolvedValue({ error: null });
  mocks.getUser.mockResolvedValue({ data: { user: { email_confirmed_at: null } }, error: null });
  mocks.deleteUser.mockResolvedValue({ error: null });
});

describe("Invitation cancellation", () => {
  it("invalidates an unaccepted invitation by deleting its account and member record only", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { status: "invited", accepted_at: null }, error: null });
    await cancelInvite();
    expect(mocks.deleteUser).toHaveBeenCalledWith(target);
    expect(mocks.chain['delete']).toHaveBeenCalledTimes(1);
    expect(mocks.chain['eq']).toHaveBeenCalledWith("user_id", target);
    expect(mocks.from).not.toHaveBeenCalledWith("resources");
  });
  it("rejects cancellation by a non-admin", async () => {
    mocks.rpc.mockResolvedValue({ data: false });
    await expect(cancelInvite()).rejects.toThrow("Only the admin");
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });
  it.each(["pending", "active", "revoked"])("does not delete a %s teacher", async (status) => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { status, accepted_at: "2026-12-02" }, error: null });
    await expect(cancelInvite()).rejects.toThrow("Only unaccepted invitations");
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });
  it("protects an invitation opened before the teacher list refreshed", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { status: "invited", accepted_at: null }, error: null });
    mocks.getUser.mockResolvedValue({ data: { user: { email_confirmed_at: "2026-12-02" } }, error: null });
    await expect(cancelInvite()).rejects.toThrow("already opened");
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });
  it("keeps the member record if invalidating the account fails", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { status: "invited", accepted_at: null }, error: null });
    mocks.deleteUser.mockResolvedValue({ error: { message: "Could not delete" } });
    await expect(cancelInvite()).rejects.toThrow("Could not delete");
    expect(mocks.chain['delete']).not.toHaveBeenCalled();
  });
});
describe("Teacher access", () => {
  it("revokes the teacher role and records removed access", async () => {
    await execute(false);
    expect(mocks.chain['delete']).toHaveBeenCalled();
    expect(mocks.chain['eq']).toHaveBeenCalledWith("role", "teacher");
    expect(mocks.chain['update']).toHaveBeenCalledWith({ status: "revoked" });
    expect(mocks.updateUser).toHaveBeenCalledWith(target, { ban_duration: "876000h" });
    expect(mocks.from).not.toHaveBeenCalledWith("resources");
  });
  it("only the administrator can remove access", async () => {
    mocks.rpc.mockResolvedValue({ data: false });
    await expect(execute(false)).rejects.toThrow("Only the admin");
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
  it("reauthorises the same teacher without deleting their account", async () => {
    await execute(true);
    expect(mocks.updateUser).toHaveBeenCalledWith(target, { ban_duration: "none" });
    expect(mocks.chain['upsert']).toHaveBeenCalledWith({ user_id: target, role: "teacher" }, { onConflict: "user_id,role" });
  });
  it("prevents removing the administrator's own access", async () => {
    await expect(execute(false, actor)).rejects.toThrow("own access");
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
});
