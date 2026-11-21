import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Mail, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inviteTeacher, listTeachers, setTeacherAccess, type MemberStatus } from "@/lib/teachers.functions";

const STATUS: Record<MemberStatus, { label: string; cls: string }> = {
  invited: { label: "Invitation sent", cls: "bg-muted text-muted-foreground" },
  pending: { label: "Waiting for your approval", cls: "bg-accent text-accent-foreground" },
  active: { label: "Authorised", cls: "bg-tag-sage text-foreground" },
  revoked: { label: "Access removed", cls: "bg-muted text-muted-foreground line-through" },
};

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB") : "—");

export function TeachersPanel() {
  const qc = useQueryClient();
  const list = useServerFn(listTeachers);
  const invite = useServerFn(inviteTeacher);
  const setAccess = useServerFn(setTeacherAccess);
  const { data = [] } = useQuery({ queryKey: ["teachers"], queryFn: () => list() });
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["teachers"] });

  async function send(mail: string) {
    setBusy(true);
    try {
      await invite({ data: { email: mail, origin: window.location.origin } });
      toast.success(`Invitation sent to ${mail}`);
      setEmail("");
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send the invitation");
    } finally {
      setBusy(false);
    }
  }

  async function access(id: string, allow: boolean, mail: string) {
    if (!allow && !confirm(`Remove access for ${mail}?`)) return;
    try {
      await setAccess({ data: { id, allow } });
      toast.success(allow ? `${mail} is now authorised` : "Access removed");
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update access");
    }
  }

  return (
    <section className="mt-8 rounded-3xl border border-primary bg-card p-6">
      <h2 className="text-2xl font-bold">Teachers</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Invite a teacher by email. They choose their own password, then you authorise them here.
      </p>
      <form onSubmit={(e) => { e.preventDefault(); void send(email); }} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="grid flex-1 gap-1">
          <Label htmlFor="t-email">Teacher&apos;s email</Label>
          <Input id="t-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Button type="submit" variant="popPrimary" disabled={busy}>
          <Mail /> Send invitation
        </Button>
      </form>
      <ul className="mt-5 divide-y divide-border">
        {data.length === 0 && <li className="py-2 text-sm text-muted-foreground">No teachers yet.</li>}
        {data.map((t) => (
          <li key={t.user_id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div>
              <div className="font-bold">{t.email}</div>
              <div className="text-xs text-muted-foreground">
                Invited {fmt(t.invited_at)} · Registered {fmt(t.accepted_at)} · Authorised {fmt(t.approved_at)}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS[t.status].cls}`}>{STATUS[t.status].label}</span>
              {t.status === "invited" && (
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => send(t.email)}>
                  <Mail /> Resend
                </Button>
              )}
              {(t.status === "pending" || t.status === "revoked") && (
                <Button size="sm" variant="outline" onClick={() => access(t.user_id, true, t.email)}>
                  <Check /> Authorise
                </Button>
              )}
              {t.status === "active" && (
                <Button size="sm" variant="ghost" onClick={() => access(t.user_id, false, t.email)}>
                  <UserMinus /> Remove access
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
