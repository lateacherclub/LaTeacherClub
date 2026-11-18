import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, Plus, Save, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ResourceCard } from "@/components/ResourceCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { LEVELS, RESOURCE_KINDS, SKILLS, detectKind, publicUrl, type ResourceKind } from "@/lib/catalog";
import { levelFoldersQuery, resourcesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Panel de administración · La Teacher Club" },
      { name: "description", content: "Añade recursos de Canva y Drive y enlaza las carpetas de cada nivel." },
      { property: "og:title", content: "Panel de administración · La Teacher Club" },
      { property: "og:description", content: "Gestión del catálogo de recursos de La Teacher Club." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const resourceSchema = z.object({
  title: z.string().trim().min(2, "Escribe un título").max(150),
  url: z.string().trim().url("El enlace no es válido").max(1000),
  kind: z.enum(["canva", "drive", "other"]),
  level: z.string().min(1, "Elige un nivel"),
  skill: z.string().min(1, "Elige una destreza"),
  description: z.string().trim().max(600),
});

function AdminPage() {
  const { isAdmin, adminChecked, session } = useAuth();
  const navigate = useNavigate();

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  if (!adminChecked) return <p className="py-20 text-center text-muted-foreground">Cargando…</p>;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-4 text-3xl font-bold">Sin permisos de administradora</h1>
        <p className="mt-2 text-muted-foreground">
          Has entrado como {session?.user.email}, pero esta cuenta no puede añadir recursos.
        </p>
        <Button variant="outline" className="mt-6" onClick={signOut}>
          <LogOut /> Cerrar sesión
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-serif italic text-muted-foreground">Panel de administración</p>
          <h1 className="text-4xl font-bold">Gestionar recursos</h1>
        </div>
        <Button variant="outline" onClick={signOut}>
          <LogOut /> Cerrar sesión
        </Button>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <AddResourceForm />
        <LevelFolders />
      </div>
      <ResourceList />
    </div>
  );
}

function AddResourceForm() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<ResourceKind>("canva");
  const [kindTouched, setKindTouched] = useState(false);
  const [level, setLevel] = useState("");
  const [skill, setSkill] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!kindTouched && url) setKind(detectKind(url));
  }, [url, kindTouched]);

  const finalUrl = url ? publicUrl(url, kind) : "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = resourceSchema.safeParse({ title, url, kind, level, skill, description });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Revisa el formulario");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("resources").insert({ ...parsed.data, url: publicUrl(parsed.data.url, parsed.data.kind) });
    setBusy(false);
    if (error) {
      toast.error(`No se pudo guardar: ${error.message}`);
      return;
    }
    toast.success("Recurso añadido");
    setTitle("");
    setUrl("");
    setDescription("");
    setKindTouched(false);
    queryClient.invalidateQueries({ queryKey: resourcesQuery.queryKey });
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-primary bg-card p-6">
      <h2 className="text-2xl font-bold">Añadir recurso</h2>
      <div className="grid gap-1.5">
        <Label htmlFor="r-title">Título</Label>
        <Input id="r-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej.: Halloween vocabulary game" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="r-url">Enlace de Canva o Drive</Label>
        <Input id="r-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.canva.com/design/…" />
        {kind === "canva" && finalUrl && finalUrl !== url.trim() && (
          <p className="text-xs text-racing">
            Se guardará en modo solo lectura: <span className="break-all font-semibold">{finalUrl}</span>
          </p>
        )}
        {kind === "canva" && (
          <p className="text-xs text-muted-foreground">
            En Canva, comparte el diseño como «Cualquier persona con el enlace · Puede ver» para que se pueda abrir sin
            permisos de edición.
          </p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-1.5">
          <Label>Tipo</Label>
          <Select
            value={kind}
            onValueChange={(v) => {
              setKind(v as ResourceKind);
              setKindTouched(true);
            }}
          >
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RESOURCE_KINDS.map((k) => (
                <SelectItem key={k.id} value={k.id}>
                  {k.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label>Nivel</Label>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="rounded-xl" aria-label="Nivel">
              <SelectValue placeholder="Elige…" />
            </SelectTrigger>
            <SelectContent>
              {LEVELS.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name} · {l.cefr}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label>Destreza</Label>
          <Select value={skill} onValueChange={setSkill}>
            <SelectTrigger className="rounded-xl" aria-label="Destreza">
              <SelectValue placeholder="Elige…" />
            </SelectTrigger>
            <SelectContent>
              {SKILLS.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="r-desc">Descripción</Label>
        <Textarea
          id="r-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Para qué sirve, cómo usarlo en clase…"
        />
      </div>
      <Button type="submit" variant="popPrimary" disabled={busy}>
        <Plus /> Añadir al catálogo
      </Button>
    </form>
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
        toast.error(`El enlace de ${LEVELS.find((l) => l.id === lvl)?.name} no es válido`);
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
      toast.error(`No se pudo guardar: ${error.message}`);
      return;
    }
    toast.success("Carpetas guardadas");
    queryClient.invalidateQueries({ queryKey: levelFoldersQuery.queryKey });
  }

  return (
    <div className="grid content-start gap-3 rounded-3xl border border-primary bg-card p-6">
      <h2 className="text-2xl font-bold">Carpetas de Drive por nivel</h2>
      <p className="text-sm text-muted-foreground">
        Pega el enlace de la carpeta de cada nivel. Si lo dejas vacío, se usará el Drive principal.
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
        <Save /> Guardar carpetas
      </Button>
    </div>
  );
}

function ResourceList() {
  const queryClient = useQueryClient();
  const { data = [] } = useQuery(resourcesQuery);

  async function remove(id: string, title: string) {
    if (!confirm(`¿Eliminar «${title}» del catálogo?`)) return;
    const { error } = await supabase.from("resources").delete().eq("id", id);
    if (error) {
      toast.error(`No se pudo eliminar: ${error.message}`);
      return;
    }
    toast.success("Recurso eliminado");
    queryClient.invalidateQueries({ queryKey: resourcesQuery.queryKey });
  }

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Recursos publicados ({data.length})</h2>
      {data.length === 0 ? (
        <p className="mt-3 text-muted-foreground">Todavía no has añadido ningún recurso.</p>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((r) => (
            <ResourceCard
              key={r.id}
              resource={r}
              actions={
                <Button size="sm" variant="ghost" onClick={() => remove(r.id, r.title)} aria-label={`Eliminar ${r.title}`}>
                  <Trash2 /> Eliminar
                </Button>
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
