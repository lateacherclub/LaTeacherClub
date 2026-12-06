import { MembersOnly } from "@/components/MembersOnly";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FolderOpen, Plus, Search, List, LayoutGrid, X, Bookmark } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ResourceCard } from "@/components/ResourceCard";
import { LEVELS, MAIN_DRIVE_URL, SKILLS, levelById, skillById } from "@/lib/catalog";
import { levelFoldersQuery, resourcesQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { readSavedResources, savedResourcesKey, sortResources, toggleSavedResource, type ResourceSort } from "@/lib/resource-browsing";
import { matchesResourceSearch } from "@/lib/resource-tags";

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
        content: "Find English teaching resources by Cambridge level, skill, topic and grammar. Open Canva presentations and download their QR codes.",
      },
      { property: "og:title", content: "Resource catalogue · La Teacher Club" },
      { property: "og:description", content: "English teaching resources by Cambridge level, skill, topic and grammar, with Canva links and QR codes." },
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
  const [view, setView] = useState<"list" | "grid">("list");
  const [sort, setSort] = useState<ResourceSort>("newest");
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedState, setSavedState] = useState<{ userId: string; ids: string[] } | null>(null);
  useEffect(() => {
    try {
      if (localStorage.getItem("ltc-resource-view") === "grid") setView("grid");
    } catch { /* Storage may be disabled. */ }
  }, []);
  function changeView(next: "list" | "grid") {
    setView(next);
    try { localStorage.setItem("ltc-resource-view", next); } catch { /* Keep the current view in memory. */ }
  }
  const navigate = useNavigate({ from: "/resources" });
  const { isEditor, session } = useAuth();
  const userId = session?.user.id;
  const savedIds = savedState?.userId === userId ? savedState?.ids ?? [] : [];
  useEffect(() => {
    if (!userId) return;
    const key = savedResourcesKey(userId);
    function loadSaved() {
      try { setSavedState({ userId: userId ?? "", ids: readSavedResources(localStorage.getItem(key)) }); }
      catch { setSavedState({ userId: userId ?? "", ids: [] }); }
    }
    loadSaved();
    function onStorage(event: StorageEvent) { if (event.key === key || event.key === null) loadSaved(); }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [userId]);

  function toggleSaved(id: string) {
    if (!userId) return;
    const next = toggleSavedResource(savedIds, id);
    setSavedState({ userId, ids: next });
    try { localStorage.setItem(savedResourcesKey(userId), JSON.stringify(next)); }
    catch { toast.error("Saved for this visit only. Browser storage is unavailable."); }
  }
  const { data: resources } = useSuspenseQuery(resourcesQuery);
  const { data: folders } = useSuspenseQuery(levelFoldersQuery);

  const filtered = useMemo(() => {
    return sortResources(resources.filter(
      (r) =>
        (!level || r.levels.includes(level)) &&
        (!skill || r.skills.includes(skill)) &&
        (!savedOnly || savedIds.includes(r.id)) &&
        matchesResourceSearch(r, q ?? ""),
    ), sort);
  }, [resources, level, skill, q, savedOnly, savedIds, sort]);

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

      <div className="mt-8 space-y-4 border-y border-border py-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative block min-w-0 flex-1 basis-64">
            <span className="sr-only">Search resources</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q ?? ""} placeholder="Search titles, topics or grammar…" className="h-11 bg-card pl-10 pr-11" onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} />
            {q && <Button size="icon" variant="ghost" className="absolute right-1 top-1/2 size-9 -translate-y-1/2" aria-label="Clear search" title="Clear search" onClick={() => navigate({ search: (p) => ({ ...p, q: undefined }), replace: true })}><X /></Button>}
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by</span>
            <Select value={sort} onValueChange={(value) => setSort(value === "title" ? "title" : "newest")}>
              <SelectTrigger aria-label="Sort by" className="h-11 w-36 bg-card"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="newest">Newest</SelectItem><SelectItem value="title">Title (A–Z)</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="flex shrink-0 gap-1 rounded-lg border border-border bg-card p-1" role="group" aria-label="Resource view">
            <Button size="icon" variant={view === "list" ? "secondary" : "ghost"} className="rounded-md" aria-label="List view" title="List view" aria-pressed={view === "list"} onClick={() => changeView("list")}><List /></Button>
            <Button size="icon" variant={view === "grid" ? "secondary" : "ghost"} className="rounded-md" aria-label="Grid view" title="Grid view" aria-pressed={view === "grid"} onClick={() => changeView("grid")}><LayoutGrid /></Button>
          </div>
        </div>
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

      </div>

      <div className="mt-5 flex min-h-9 flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 rounded-lg border border-border bg-card p-1" role="group" aria-label="Resource collection">
            <Button variant={!savedOnly ? "secondary" : "ghost"} size="sm" aria-pressed={!savedOnly} onClick={() => setSavedOnly(false)}>All resources</Button>
            <Button variant={savedOnly ? "secondary" : "ghost"} size="sm" aria-pressed={savedOnly} onClick={() => setSavedOnly(true)}><Bookmark /> Saved</Button>
          </div>
          <p className="text-sm text-muted-foreground">{filtered.length} {filtered.length === 1 ? "resource" : "resources"}</p>
        </div>
        {(level || skill || q || savedOnly) && <Button variant="ghost" size="sm" onClick={() => { setSavedOnly(false); void navigate({ search: {}, replace: true }); }}><X /> Clear filters</Button>}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-primary/40 p-10 text-center">
          <h2 className="text-2xl font-bold text-foreground">{savedOnly ? "No saved resources found" : "No resources here yet"}</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            {savedOnly ? "Your saved collection is empty for these filters." : "Try another level or skill, or open the Google Drive folder to see all the files."}
          </p>
        </div>
      ) : (
        <div className={cn("mt-3", view === "list" ? "overflow-hidden rounded-lg border border-border" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3")}>
          {filtered.map((r) => <ResourceCard key={r.id} resource={r} layout={view} editable={isEditor} saved={savedIds.includes(r.id)} onToggleSaved={() => toggleSaved(r.id)} />)}
        </div>
      )}
    </div>
  );
}
