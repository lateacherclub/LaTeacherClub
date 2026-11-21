import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ResourceCard } from "@/components/ResourceCard";
import { supabase } from "@/integrations/supabase/client";
import { AdminOnly } from "@/components/AdminOnly";
import { TeachersPanel } from "@/components/TeachersPanel";
import { useAuth } from "@/hooks/use-auth";
import { EditResourceButton } from "@/components/EditResourceButton";
import { QR_BUCKET } from "@/lib/qr-upload";
import { LEVELS } from "@/lib/catalog";
import { levelFoldersQuery, resourcesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin panel · La Teacher Club" },
      { name: "description", content: "Add Canva and Drive links and connect a Drive folder to each level." },
      { property: "og:title", content: "Admin panel · La Teacher Club" },
      { property: "og:description", content: "Manage the La Teacher Club resource catalogue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }
  return (
    <AdminOnly>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-serif italic text-muted-foreground">Admin panel</p>
            <h1 className="text-4xl font-bold">Manage resources</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="popPrimary" size="lg">
              <Link to="/add">
                <Plus /> Add link
              </Link>
            </Button>
            <Button variant="outline" size="lg" onClick={signOut}>
              <LogOut /> Sign out
            </Button>
          </div>
        </div>
        {isAdmin && (
          <>
            <div className="mt-8">
              <LevelFolders />
            </div>
            <TeachersPanel />
          </>
        )}
        <ResourceList />
      </div>
    </AdminOnly>
  );
}

function LevelFolders() {
  const queryClient = useQueryClient();
  const { data } = useQuery(levelFoldersQuery);
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) setValues(Object.fromEntries(data.map((f) => [f.level, f.drive_url ?? ""])));
  }, [data]);

  async function save() {
    for (const [lvl, v] of Object.entries(values)) {
      if (v.trim() && !z.string().url().safeParse(v.trim()).success) {
        toast.error(`The ${LEVELS.find((l) => l.id === lvl)?.name} link is not valid`);
        return;
      }
    }
    setBusy(true);
    const rows = LEVELS.map((l) => ({
      level: l.id,
      drive_url: values[l.id]?.trim() || null,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase.from("level_folders").upsert(rows);
    setBusy(false);
    if (error) {
      toast.error(`Could not save: ${error.message}`);
      return;
    }
    toast.success("Folders saved");
    queryClient.invalidateQueries({ queryKey: levelFoldersQuery.queryKey });
  }

  return (
    <div className="grid content-start gap-3 rounded-3xl border border-primary bg-card p-6 md:grid-cols-2 md:gap-x-8">
      <h2 className="text-2xl font-bold">Drive folder for each level</h2>
      <p className="text-sm text-muted-foreground">
        Paste the folder link for each level. If you leave it empty, the main Drive is used.
      </p>
      {LEVELS.map((l) => (
        <div key={l.id} className="grid grid-cols-[7.5rem_1fr] items-center gap-3">
          <Label htmlFor={`f-${l.id}`} className="text-sm">
            {l.name}
          </Label>
          <Input
            id={`f-${l.id}`}
            value={values[l.id] ?? ""}
            onChange={(e) => setValues((v) => ({ ...v, [l.id]: e.target.value }))}
            placeholder="https://drive.google.com/drive/folders/…"
            className="h-9 rounded-xl"
          />
        </div>
      ))}
      <Button variant="popCard" onClick={save} disabled={busy} className="mt-2">
        <Save /> Save folders
      </Button>
    </div>
  );
}

function ResourceList() {
  const queryClient = useQueryClient();
  const { data = [] } = useQuery(resourcesQuery);

  async function remove(id: string, title: string, qrPath: string | null) {
    if (!confirm(`Remove "${title}" from the catalogue?`)) return;
    const { error } = await supabase.from("resources").delete().eq("id", id);
    if (error) {
      toast.error(`Could not remove: ${error.message}`);
      return;
    }
    if (qrPath) await supabase.storage.from(QR_BUCKET).remove([qrPath]);
    toast.success("Resource removed");
    queryClient.invalidateQueries({ queryKey: resourcesQuery.queryKey });
  }

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Published resources ({data.length})</h2>
      {data.length === 0 ? (
        <p className="mt-3 text-muted-foreground">You haven&apos;t added any resources yet.</p>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((r) => (
            <ResourceCard
              key={r.id}
              resource={r}
              actions={
                <>
                <EditResourceButton resource={r} />
                <Button size="sm" variant="ghost" onClick={() => remove(r.id, r.title, r.qr_image_url)} aria-label={`Remove ${r.title}`}>
                  <Trash2 /> Remove
                </Button>
                </>
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
