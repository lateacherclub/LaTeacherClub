import { MembersOnly } from "@/components/MembersOnly";
import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FolderOpen, Plus, Search } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResourceCard } from "@/components/ResourceCard";
import { EditResourceButton } from "@/components/EditResourceButton";
import { DeleteResourceButton } from "@/components/DeleteResourceButton";
import { LEVELS, MAIN_DRIVE_URL, SKILLS, levelById, skillById } from "@/lib/catalog";
import { levelFoldersQuery, resourcesQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

type Search = { level?: string | undefined; skill?: string | undefined; q?: string | undefined };

export const Route = createFileRoute("/_authenticated/resources")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    level: typeof s["level"] === "string" && levelById(s["level"]) ? s["level"] : undefined,
    skill: typeof s["skill"] === "string" && skillById(s["skill"]) ? s["skill"] : undefined,
    q: typeof s["q"] === "string" && s["q"] ? s["q"] : undefined,
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(resourcesQuery),
      context.queryClient.ensureQueryData(levelFoldersQuery),
    ]),
  head: () => ({
    meta: [
      { title: "Resource catalogue · La Teacher Club" },
      {
        name: "description",
        content: "Filter English teaching resources by Cambridge level and skill. Open Canva presentations and download their QR codes.",
      },
      { property: "og:title", content: "Resource catalogue · La Teacher Club" },
      { property: "og:description", content: "English teaching resources by Cambridge level and skill, with Canva links and QR codes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <MembersOnly>
      <ResourcesPage />
    </MembersOnly>
  ),
});

const chip =
  "rounded-full border border-primary/50 px-3.5 py-1.5 text-sm font-bold transition-colors hover:bg-accent";
const chipActive = "border-primary bg-primary text-primary-foreground hover:bg-primary";

function ResourcesPage() {
  const { level, skill, q } = Route.useSearch();
  const navigate = useNavigate({ from: "/resources" });
  const { isEditor } = useAuth();
  const { data: resources } = useSuspenseQuery(resourcesQuery);
  const { data: folders } = useSuspenseQuery(levelFoldersQuery);

  const filtered = useMemo(() => {
    const needle = (q ?? "").toLowerCase().trim();
    return resources.filter(
      (r) =>
        (!level || r.levels.includes(level)) &&
        (!skill || r.skills.includes(skill)) &&
        (!needle || `${r.title} ${r.description}`.toLowerCase().includes(needle)),
    );
  }, [resources, level, skill, q]);

  const levelInfo = level ? levelById(level) : undefined;
  const levelFolder = level ? folders.find((f) => f.level === level)?.drive_url : undefined;
  const driveHref = levelFolder || MAIN_DRIVE_URL;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-serif italic text-muted-foreground">Catalogue</p>
          <h1 className="text-4xl font-bold text-foreground sm:text-5xl">
            {levelInfo ? `${levelInfo.name} · ${levelInfo.cefr}` : "All resources"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          {isEditor && (
            <Button asChild variant="popCard">
              <Link to="/add">
                <Plus /> Add link
              </Link>
            </Button>
          )}
          <Button asChild variant="popPrimary">
            <a href={driveHref} target="_blank" rel="noreferrer">
              <FolderOpen /> {levelFolder ? `${levelInfo?.name} Drive folder` : "Main Google Drive"}
            </a>
          </Button>
        </div>
      </div>

      <div className="mt-8 space-y-5 rounded-3xl border border-primary/30 bg-card p-5">
        <div>
          <p className="mb-2 font-serif text-xs uppercase tracking-wider text-muted-foreground">Level</p>
          <div className="flex flex-wrap gap-2">
            <Link to="." search={(p) => ({ ...p, level: undefined })} className={cn(chip, !level && chipActive)}>
              All
            </Link>
            {LEVELS.map((l) => (
              <Link key={l.id} to="." search={(p) => ({ ...p, level: l.id })} className={cn(chip, level === l.id && chipActive)}>
                {l.name} <span className="font-normal opacity-70">{l.cefr}</span>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 font-serif text-xs uppercase tracking-wider text-muted-foreground">Skill</p>
          <div className="flex flex-wrap gap-2">
            <Link to="." search={(p) => ({ ...p, skill: undefined })} className={cn(chip, !skill && chipActive)}>
              All
            </Link>
            {SKILLS.map((s) => (
              <Link key={s.id} to="." search={(p) => ({ ...p, skill: s.id })} className={cn(chip, skill === s.id && chipActive)}>
                {s.name}
              </Link>
            ))}
          </div>
        </div>
        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            defaultValue={q ?? ""}
            placeholder="Search by title or description…"
            className="h-11 rounded-full bg-background pl-10"
            onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
          />
        </label>
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? "resource" : "resources"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-primary/40 p-10 text-center">
          <h2 className="text-2xl font-bold text-foreground">No resources here yet</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Try another level or skill, or open the Google Drive folder to see all the files.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <ResourceCard key={r.id} resource={r} actions={
                isEditor ? (
                  <>
                    <EditResourceButton resource={r} />
                    <DeleteResourceButton resource={r} />
                  </>
                ) : undefined
              } />
          ))}
        </div>
      )}
    </div>
  );
}
