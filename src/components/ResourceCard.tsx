import { useState } from "react";
import { ExternalLink, Eye, FolderOpen, Link2, Presentation, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QrDialog } from "./QrDialog";
import { levelById, publicUrl, skillById, toCanvaEmbedUrl } from "@/lib/catalog";
import type { ResourceRow } from "@/lib/queries";

const KIND_META = {
  canva: { label: "Canva · view only", Icon: Presentation },
  drive: { label: "Google Drive", Icon: FolderOpen },
  other: { label: "Link", Icon: Link2 },
} as const;

export function ResourceCard({ resource, actions }: { resource: ResourceRow; actions?: React.ReactNode }) {
  const [preview, setPreview] = useState(false);
  const levels = resource.levels.map(levelById).filter((l) => l !== undefined);
  const skills = resource.skills.map(skillById).filter((s) => s !== undefined);
  const kind = (resource.kind in KIND_META ? resource.kind : "other") as keyof typeof KIND_META;
  const live = kind === "canva" && resource.keep_original_link;
  const meta = live ? { label: "Canva · class link", Icon: Users } : KIND_META[kind];
  const url = publicUrl(resource.url, resource.kind, resource.keep_original_link);
  const embed = kind === "canva" && !live ? toCanvaEmbedUrl(resource.url) : null;

  return (
    <article className="flex flex-col rounded-3xl border border-primary/30 bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
        <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-primary-foreground">
          <meta.Icon className="h-3.5 w-3.5" /> {meta.label}
        </span>
        {levels.map((level) => (
          <span key={level.id} className={`rounded-full border border-primary/25 px-2.5 py-1 text-foreground ${level.tag}`}>
            {level.name} · {level.cefr}
          </span>
        ))}
        {skills.map((skill) => (
          <span key={skill.id} className="rounded-full border border-primary/25 px-2.5 py-1 text-foreground">{skill.name}</span>
        ))}
      </div>
      <h3 className="mt-3 text-xl font-bold leading-snug text-foreground">{resource.title}</h3>
      {resource.description && (
        <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{resource.description}</p>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button asChild size="sm" variant="popPrimary">
          <a href={url} target="_blank" rel="noreferrer">
            <ExternalLink /> {kind === "canva" ? "Open presentation" : "Open"}
          </a>
        </Button>
        {embed && (
          <Button size="sm" variant="outline" onClick={() => setPreview(true)}>
            <Eye /> Preview
          </Button>
        )}
        <QrDialog url={url} title={resource.title} qrPath={resource.qr_image_url} />
        {actions}
      </div>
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
