import { useState } from "react";
import { ExternalLink, Eye, FolderOpen, Link2, Presentation, Users, MoreHorizontal, Pencil, Trash2, Copy, Bookmark, Monitor } from "lucide-react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { EditResourceButton } from "./EditResourceButton";
import { DeleteResourceButton } from "./DeleteResourceButton";
import { QrDialog } from "./QrDialog";
import { ClassroomProjector } from "./ClassroomProjector";
import { levelById, publicUrl, skillById, toCanvaEmbedUrl } from "@/lib/catalog";
import type { ResourceRow } from "@/lib/queries";

const KIND_META = {
  canva: { label: "Canva · view only", Icon: Presentation },
  drive: { label: "Google Drive", Icon: FolderOpen },
  other: { label: "Link", Icon: Link2 },
} as const;

export function ResourceCard({ resource, actions, layout = "grid", editable = false, saved = false, onToggleSaved }: {
  resource: ResourceRow;
  actions?: React.ReactNode;
  layout?: "list" | "grid";
  editable?: boolean;
  saved?: boolean;
  onToggleSaved?: () => void;
}) {
  const [action, setAction] = useState<"edit" | "delete" | null>(null);
  const list = layout === "list";
  const [preview, setPreview] = useState(false);
  const [project, setProject] = useState(false);
  const levels = resource.levels.map(levelById).filter((l) => l !== undefined);
  const skills = resource.skills.map(skillById).filter((s) => s !== undefined);
  const kind = (resource.kind in KIND_META ? resource.kind : "other") as keyof typeof KIND_META;
  const live = kind === "canva" && resource.keep_original_link;
  const meta = live ? { label: "Canva · class link", Icon: Users } : KIND_META[kind];
  const url = publicUrl(resource.url, resource.kind, resource.keep_original_link);
  const embed = kind === "canva" && !live ? toCanvaEmbedUrl(resource.url) : null;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Could not copy the link. Please try again.");
    }
  }

  return (
    <article className={cn(
      "min-w-0 bg-card text-foreground",
      list ? "grid gap-3 border-b border-border px-4 py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-x-6 lg:grid-cols-[minmax(0,1fr)_minmax(180px,260px)_auto]" : "flex flex-col gap-4 rounded-lg border border-border p-5",
    )}>
      <div className="flex min-w-0 items-start gap-3">
        <span title={meta.label} className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
          <meta.Icon className="size-5" aria-label={meta.label} />
        </span>
        <div className="min-w-0">
          <h3 className="break-words text-base font-bold leading-snug">{resource.title}</h3>
          {resource.tags?.length > 0 && <p className="mt-1 break-words text-xs text-muted-foreground">{resource.tags.join(" · ")}</p>}
          {resource.description && <p className="mt-1 line-clamp-1 break-words text-sm text-muted-foreground" title={resource.description}>{resource.description}</p>}
          <p className="mt-1 text-xs text-muted-foreground">{meta.label}</p>
        </div>
      </div>
      <div className={cn("min-w-0 space-y-1.5", list && "md:col-start-1 lg:col-start-auto lg:row-start-auto")}>
        <div className="flex flex-wrap gap-1.5">
          {levels.map((level) => <span key={level.id} className="rounded border border-border bg-background px-2 py-0.5 text-xs font-semibold">{level.name} · {level.cefr}</span>)}
        </div>
        <p className="break-words text-xs text-muted-foreground">{skills.map((skill) => skill.name).join(" · ")}</p>
      </div>
      <div className={cn("flex shrink-0 flex-wrap items-center gap-2", list ? "md:col-start-2 md:row-start-1 md:row-span-2 lg:col-start-auto lg:row-start-auto lg:row-span-1" : "mt-auto pt-1")}>
        <Button asChild size="sm" variant="default">
          <a href={url} target="_blank" rel="noreferrer" aria-label={`Open ${resource.title}`}><ExternalLink /> Open</a>
        </Button>
        <Button size="icon" variant="outline" aria-label={`Project ${resource.title}`} title="Project in classroom" onClick={() => setProject(true)}><Monitor /></Button>
        <QrDialog url={url} title={resource.title} qrPath={resource.qr_image_url} onProject={() => setProject(true)} />
        {onToggleSaved && <TooltipProvider delayDuration={300}><Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" variant="ghost" className={cn("size-8", saved && "text-primary")} aria-label={`${saved ? "Unsave" : "Save"} ${resource.title}`} aria-pressed={saved} onClick={onToggleSaved}>
              <Bookmark className={cn(saved && "fill-current")} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{saved ? "Remove from saved" : "Save resource"}</TooltipContent>
        </Tooltip></TooltipProvider>}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="ghost" className="size-8" aria-label={`More options for ${resource.title}`} title="More options"><MoreHorizontal /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => void copyLink()}><Copy /> Copy link</DropdownMenuItem>
            {embed && <DropdownMenuItem onSelect={() => setPreview(true)}><Eye /> Preview</DropdownMenuItem>}
            {editable && <DropdownMenuSeparator />}
            {editable && <DropdownMenuItem onSelect={() => setAction("edit")}><Pencil /> Edit</DropdownMenuItem>}
            {editable && <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setAction("delete")}><Trash2 /> Delete</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
        {actions}
      </div>
      <ClassroomProjector open={project} onOpenChange={setProject} url={url} title={resource.title} qrPath={resource.qr_image_url} embed={embed} />
      {editable && <>
        <EditResourceButton resource={resource} hideTrigger open={action === "edit"} onOpenChange={(open) => setAction(open ? "edit" : null)} />
        <DeleteResourceButton resource={resource} hideTrigger open={action === "delete"} onOpenChange={(open) => setAction(open ? "delete" : null)} />
      </>}
      {embed && (
        <Dialog open={preview} onOpenChange={setPreview}>
          <DialogContent className="max-w-5xl bg-card">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">{resource.title}</DialogTitle>
              <DialogDescription>View-only preview: the original template cannot be changed.</DialogDescription>
            </DialogHeader>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-muted">
              {preview && (
                <iframe
                  src={embed}
                  title={resource.title}
                  loading="lazy"
                  allow="fullscreen"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </article>
  );
}
