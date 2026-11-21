import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { UserPlus, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addTeacher, listTeachers, removeTeacher } from "@/lib/teachers.functions";

export function TeachersPanel() {
  const qc = useQueryClient();
  const list = useServerFn(listTeachers);
  const add = useServerFn(addTeacher);
  const remove = useServerFn(removeTeacher);
  const { data = [] } = useQuery({ queryKey: ["teachers"], queryFn: () => list() });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await add({ data: { email, password } });
      toast.success(`${email} can now sign in and add links`);
      setEmail("");
      setPassword("");
      qc.invalidateQueries({ queryKey: ["teachers"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add teacher");
    } finally {
      setBusy(false);
    }
  }

  async function revoke(id: string, mail: string) {
    if (!confirm(`Remove editing access for ${mail}?`)) return;
    try {
      await remove({ data: { id } });
      toast.success("Access removed");
      qc.invalidateQueries({ queryKey: ["teachers"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove");
    }
  }

  return (
    <section className="mt-8 rounded-3xl border border-primary bg-card p-6">
      <h2 className="text-2xl font-bold">Teachers</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Create an account for each teacher. They sign in with this email and password and can add and edit links.
      </p>
      <form onSubmit={submit} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <div className="grid gap-1">
          <Label htmlFor="t-email">Email</Label>
          <Input id="t-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="t-pass">Password (min. 8 characters)</Label>
          <Input id="t-pass" type="text" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" variant="popPrimary" disabled={busy}>
          <UserPlus /> Add teacher
        </Button>
      </form>
      <ul className="mt-5 divide-y divide-border">
        {data.length === 0 && <li className="py-2 text-sm text-muted-foreground">No teachers yet.</li>}
        {data.map((t) => (
          <li key={t.id} className="flex items-center justify-between py-2">
            <span>{t.email}</span>
            <Button size="sm" variant="ghost" onClick={() => revoke(t.id, t.email)}>
              <UserMinus /> Remove access
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
