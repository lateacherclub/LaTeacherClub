import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Link2, Mail, UserMinus, X } from "lucide-react";
import { gmailComposeUrl, inviteEmailHtml, inviteEmailText } from "@/lib/invite-email";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { cancelTeacherInvitation, inviteTeacher, listTeachers, setTeacherAccess, type MemberStatus } from "@/lib/teachers.functions";

const STATUS: Record<MemberStatus, { label: string; cls: string }> = {
  invited: { label: "Invitation generated", cls: "bg-muted text-muted-foreground" },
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
  const cancelInvitation = useServerFn(cancelTeacherInvitation);
  const { data = [] } = useQuery({ queryKey: ["teachers"], queryFn: () => list() });
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<{ email: string; link: string } | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ id: string; email: string } | null>(null);
  const [accessBusy, setAccessBusy] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<{ id: string; email: string } | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["teachers"] });

  async function send(mail: string) {
    setBusy(true);
    try {
      const res = await invite({ data: { email: mail, origin: "https://lateacherclub.lovable.app" } });
      setReady({ email: mail, link: res.link });
      toast.success(`Invitation ready for ${mail}`);
      setEmail("");
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the invitation");
    } finally {
      setBusy(false);
    }
  }

  async function cancelPendingInvitation() {
    if (!cancelTarget) return;
    setAccessBusy(true);
    try {
      await cancelInvitation({ data: { id: cancelTarget.id } });
      if (ready?.email === cancelTarget.email) setReady(null);
      setCancelTarget(null);
      toast.success("Invitation cancelled");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel the invitation");
      void refresh();
    } finally {
      setAccessBusy(false);
    }
  }

  async function copyEmail(link: string) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([inviteEmailHtml(link)], { type: "text/html" }),
          "text/plain": new Blob([inviteEmailText(link)], { type: "text/plain" }),
        }),
      ]);
    } catch {
      await navigator.clipboard.writeText(inviteEmailText(link));
    }
    toast.success("Email copied — paste it into Gmail");
  }

  async function copyLink(link: string) {
    await navigator.clipboard.writeText(link);
    toast.success("Link copied");
  }

  async function access(id: string, allow: boolean, mail: string) {
    setAccessBusy(true);
    try {
      await setAccess({ data: { id, allow } });
      toast.success(allow ? `${mail} is now authorised` : "Access removed");
      setRemoveTarget(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update access");
    } finally {
      setAccessBusy(false);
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
          <Mail /> Generate invitation
        </Button>
      </form>
      {ready && (
        <div className="mt-5 rounded-2xl border border-primary/40 bg-background p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-bold">Invitation ready for {ready.email}</div>
              <p className="text-xs text-muted-foreground">
                Tip: "Copy email text" keeps the designed layout when pasted into Gmail. "Open in Gmail" opens a plain-text version.
              </p>
            </div>
            <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setReady(null)}><X /></Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="popPrimary" asChild>
              <a href={gmailComposeUrl(ready.email, ready.link)} target="_blank" rel="noreferrer"><Mail /> Open in Gmail</a>
            </Button>
            <Button size="sm" variant="outline" onClick={() => copyEmail(ready.link)}><Copy /> Copy email text</Button>
            <Button size="sm" variant="outline" onClick={() => copyLink(ready.link)}><Link2 /> Copy link</Button>
          </div>
          <div className="mt-4 overflow-hidden rounded-xl border border-border" dangerouslySetInnerHTML={{ __html: inviteEmailHtml(ready.link) }} />
        </div>
      )}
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
                <>
                <Button size="sm" variant="ghost" disabled={busy || accessBusy} onClick={() => send(t.email)}>
                  <Mail /> New link
                </Button>
                <Button size="sm" variant="destructive" disabled={busy || accessBusy} onClick={() => setCancelTarget({ id: t.user_id, email: t.email })}>
                  <X /> Cancel invitation
                </Button>
                </>
              )}
              {(t.status === "pending" || t.status === "revoked") && (
                <Button size="sm" variant="outline" disabled={accessBusy} onClick={() => access(t.user_id, true, t.email)}>
                  <Check /> Authorise
                </Button>
              )}
              {t.status === "active" && (
                <Button size="sm" variant="destructive" disabled={accessBusy} onClick={() => setRemoveTarget({ id: t.user_id, email: t.email })}>
                  <UserMinus /> Remove access
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <AlertDialog open={removeTarget !== null} onOpenChange={(open) => { if (!open && !accessBusy) setRemoveTarget(null); }}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this teacher&apos;s access?</AlertDialogTitle>
            <AlertDialogDescription>
              {removeTarget?.email} will no longer be able to access the platform. Their shared resources will remain. You can authorise them again later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={accessBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={accessBusy} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={(event) => {
              event.preventDefault();
              if (removeTarget) void access(removeTarget.id, false, removeTarget.email);
            }}>
              <UserMinus /> Remove access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={cancelTarget !== null} onOpenChange={(open) => { if (!open && !accessBusy) setCancelTarget(null); }}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this invitation?</AlertDialogTitle>
            <AlertDialogDescription>
              The invitation for {cancelTarget?.email} will be removed and its links will no longer work. You can send a new invitation later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={accessBusy}>Keep invitation</AlertDialogCancel>
            <AlertDialogAction disabled={accessBusy} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={(event) => {
              event.preventDefault();
              void cancelPendingInvitation();
            }}>
              <X /> Cancel invitation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
