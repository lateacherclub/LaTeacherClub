import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FolderOpen, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResourceCard } from "@/components/ResourceCard";
import { LEVELS, MAIN_DRIVE_URL, SKILLS, levelById, skillById } from "@/lib/catalog";
import { levelFoldersQuery, resourcesQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

type Search = { nivel?: string | undefined; destreza?: string | undefined; q?: string | undefined };

export const Route = createFileRoute("/recursos")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    nivel: typeof s["nivel"] === "string" && levelById(s["nivel"]) ? s["nivel"] : undefined,
    destreza: typeof s["destreza"] === "string" && skillById(s["destreza"]) ? s["destreza"] : undefined,
    q: typeof s["q"] === "string" && s["q"] ? s["q"] : undefined,
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(resourcesQuery),
      context.queryClient.ensureQueryData(levelFoldersQuery),
    ]),
  head: () => ({
    meta: [
      { title: "Catálogo de recursos · La Teacher Club" },
      {
        name: "description",
        content: "Filtra recursos de inglés por nivel Cambridge y destreza. Abre presentaciones de Canva en solo lectura y descarga su código QR.",
      },
      { property: "og:title", content: "Catálogo de recursos · La Teacher Club" },
      { property: "og:description", content: "Recursos de inglés por nivel Cambridge y destreza, con Canva en solo lectura y códigos QR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Recursos,
});

const chip =
  "rounded-full border border-primary/50 px-3.5 py-1.5 text-sm font-bold transition-colors hover:bg-accent";
const chipActive = "border-primary bg-primary text-primary-foreground hover:bg-primary";

function Recursos() {
  const { nivel, destreza, q } = Route.useSearch();
  const navigate = useNavigate({ from: "/recursos" });
  const { data: resources } = useSuspenseQuery(resourcesQuery);
  const { data: folders } = useSuspenseQuery(levelFoldersQuery);

  const filtered = useMemo(() => {
    const needle = (q ?? "").toLowerCase().trim();
    return resources.filter(
      (r) =>
        (!nivel || r.level === nivel) &&
        (!destreza || r.skill === destreza) &&
        (!needle || `${r.title} ${r.description}`.toLowerCase().includes(needle)),
    );
  }, [resources, nivel, destreza, q]);

  const level = nivel ? levelById(nivel) : undefined;
  const levelFolder = nivel ? folders.find((f) => f.level === nivel)?.drive_url : undefined;
  const driveHref = levelFolder || MAIN_DRIVE_URL;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-serif italic text-muted-foreground">Catálogo</p>
          <h1 className="text-4xl font-bold text-foreground sm:text-5xl">
            {level ? `${level.name} · ${level.cefr}` : "Todos los recursos"}
          </h1>
        </div>
        <Button asChild variant="popPrimary">
          <a href={driveHref} target="_blank" rel="noreferrer">
            <FolderOpen /> {levelFolder ? `Carpeta de Drive · ${level?.name}` : "Google Drive principal"}
          </a>
        </Button>
      </div>

      <div className="mt-8 space-y-5 rounded-3xl border border-primary/30 bg-card p-5">
        <div>
          <p className="mb-2 font-serif text-xs uppercase tracking-wider text-muted-foreground">Nivel</p>
          <div className="flex flex-wrap gap-2">
            <Link to="." search={(p) => ({ ...p, nivel: undefined })} className={cn(chip, !nivel && chipActive)}>
              Todos
            </Link>
            {LEVELS.map((l) => (
              <Link key={l.id} to="." search={(p) => ({ ...p, nivel: l.id })} className={cn(chip, nivel === l.id && chipActive)}>
                {l.name} <span className="font-normal opacity-70">{l.cefr}</span>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 font-serif text-xs uppercase tracking-wider text-muted-foreground">Destreza</p>
          <div className="flex flex-wrap gap-2">
            <Link to="." search={(p) => ({ ...p, destreza: undefined })} className={cn(chip, !destreza && chipActive)}>
              Todas
            </Link>
            {SKILLS.map((s) => (
              <Link key={s.id} to="." search={(p) => ({ ...p, destreza: s.id })} className={cn(chip, destreza === s.id && chipActive)}>
                {s.name}
              </Link>
            ))}
          </div>
        </div>
        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            defaultValue={q ?? ""}
            placeholder="Buscar por título o descripción…"
            className="h-11 rounded-full bg-background pl-10"
            onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
          />
        </label>
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? "recurso" : "recursos"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-primary/40 p-10 text-center">
          <h2 className="text-2xl font-bold text-foreground">Aún no hay recursos aquí</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Prueba con otro nivel o destreza, o entra en la carpeta de Google Drive para ver todos los archivos.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <ResourceCard key={r.id} resource={r} />
          ))}
        </div>
      )}
    </div>
  );
}
