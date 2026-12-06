import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardPaste, ImageUp, Plus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { LEVELS, SKILLS, detectKind, publicUrl } from "@/lib/catalog";
import { resourcesQuery, type ResourceRow } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { QR_BUCKET, decodeQrImage, uploadQrImage } from "@/lib/qr-upload";
import { ResourceTagsInput } from "./ResourceTagsInput";
import { normaliseTags } from "@/lib/resource-tags";

const schema = z.object({
  title: z.string().trim().min(2, "Write a title").max(150),
  url: z.string().trim().url("Paste a valid link (or upload a QR code that contains one)").max(1000),
  levels: z.array(z.string()).min(1, "Choose at least one level"),
  skills: z.array(z.string()).min(1, "Choose at least one skill"),
  description: z.string().trim().max(600),
  tags: z.array(z.string().trim().min(1)),
});

const chip = "rounded-full border border-primary/50 px-3 py-1.5 text-sm font-bold transition-colors hover:bg-accent";
const chipOn = "border-primary bg-primary text-primary-foreground hover:bg-primary";

function toggle(list: string[], id: string) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function AddLinkForm({ onAdded, resource }: { onAdded?: () => void; resource?: ResourceRow }) {
  const queryClient = useQueryClient();
  const editing = !!resource;
  const [title, setTitle] = useState(resource?.title ?? "");
  const [url, setUrl] = useState(resource?.url ?? "");
  const [levels, setLevels] = useState<string[]>(resource?.levels ?? []);
  const [skills, setSkills] = useState<string[]>(resource?.skills ?? []);
  const [description, setDescription] = useState(resource?.description ?? "");
  const [tags, setTags] = useState<string[]>(resource?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");
  const [classLink, setClassLink] = useState(resource?.keep_original_link ?? false);
  const [existingQr, setExistingQr] = useState<string | null>(resource?.qr_image_url ?? null);
  const [existingQrUrl, setExistingQrUrl] = useState<string | null>(null);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const kind = url ? detectKind(url) : "other";
  const isCanva = kind === "canva";
  const finalUrl = url ? publicUrl(url, kind, classLink) : "";

  useEffect(() => {
    if (!existingQr) return setExistingQrUrl(null);
    void supabase.storage.from(QR_BUCKET).createSignedUrl(existingQr, 600).then(({ data }) => setExistingQrUrl(data?.signedUrl ?? null));
  }, [existingQr]);

  useEffect(() => {
    return () => {
      if (qrPreview) URL.revokeObjectURL(qrPreview);
    };
  }, [qrPreview]);

  async function pasteLink() {
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (!text) {
        toast.error("Your clipboard is empty");
        return;
      }
      setUrl(text);
    } catch {
      toast.error("Your browser blocked pasting. Click the link box and press Ctrl+V (⌘+V).");
    }
  }

  async function handleQrFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image of the QR code");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("The image must be smaller than 5 MB");
      return;
    }
    setQrFile(file);
    setQrPreview(URL.createObjectURL(file));
    const link = await decodeQrImage(file);
    if (link && /^https?:\/\//i.test(link)) {
      if (!url) {
        setUrl(link);
        toast.success("Link read from the QR code");
      }
    } else {
      toast.message("QR saved. We couldn't read a link from it, so paste the link too.");
    }
  }

  function onPasteImage(e: React.ClipboardEvent) {
    const item = Array.from(e.clipboardData.items).find((i) => i.type.startsWith("image/"));
    const file = item?.getAsFile();
    if (file) {
      e.preventDefault();
      void handleQrFile(new File([file], "qr.png", { type: file.type }));
    }
  }

  function clearQr() {
    setQrFile(null);
    setQrPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ title, url, levels, skills, description, tags: normaliseTags([...tags, tagDraft]) });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check the form");
      return;
    }
    setBusy(true);
    try {
      const qrPath = qrFile ? await uploadQrImage(qrFile) : existingQr;
      const k = detectKind(parsed.data.url);
      const keep = k === "canva" && classLink;
      const row = {
        ...parsed.data,
        level: parsed.data.levels[0] ?? "",
        skill: parsed.data.skills[0] ?? "",
        kind: k,
        url: publicUrl(parsed.data.url, k, keep),
        keep_original_link: keep,
        qr_image_url: qrPath,
      };
      if (resource) {
        const { error } = await supabase.from("resources").update(row).eq("id", resource.id);
        if (error) throw error;
        const old = resource.qr_image_url;
        if (old && old !== qrPath) await supabase.storage.from(QR_BUCKET).remove([old]);
        toast.success("Changes saved");
        queryClient.invalidateQueries({ queryKey: resourcesQuery.queryKey });
        onAdded?.();
        return;
      }
      const { error } = await supabase.from("resources").insert(row);
      if (error) throw error;
      toast.success("Link added to the catalogue");
      setTitle("");
      setUrl("");
      setDescription("");
      setTags([]);
      setTagDraft("");
      setClassLink(false);
      clearQr();
      queryClient.invalidateQueries({ queryKey: resourcesQuery.queryKey });
      onAdded?.();
    } catch (err) {
      toast.error(`Could not save: ${err instanceof Error ? err.message : "unknown error"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} onPaste={onPasteImage} className="grid gap-5 rounded-3xl border border-primary bg-card p-6 sm:p-8">
      <div className="grid gap-1.5">
        <Label htmlFor="r-title">Title</Label>
        <Input
          id="r-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Present Perfect board game · Halloween vocabulary"
          className="h-11 rounded-xl"
        />
        <p className="text-xs text-muted-foreground">The game, topic or verb tense you&apos;re working on.</p>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="r-url">Link</Label>
        <div className="flex gap-2">
          <Input
            id="r-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste your Canva or Drive link"
            className="h-11 rounded-xl"
          />
          <Button type="button" variant="outline" className="h-11 shrink-0" onClick={pasteLink}>
            <ClipboardPaste /> Paste
          </Button>
        </div>
        {isCanva && finalUrl && finalUrl !== url.trim() && (
          <p className="text-xs text-racing">
            It will open in view-only mode: <span className="break-all font-semibold">{finalUrl}</span>
          </p>
        )}
      </div>

      {isCanva && (
        <label className="flex items-start gap-3 rounded-2xl border border-primary/30 bg-background p-4">
          <Switch checked={classLink} onCheckedChange={setClassLink} className="mt-0.5" />
          <span className="text-sm">
            <span className="block font-bold">Students work in this presentation</span>
            <span className="text-muted-foreground">
              Keeps your link exactly as pasted, so students and teachers can interact with it. Use a copy of your
              design, not the original template. Leave it off to open your template in view-only mode.
            </span>
          </span>
        </label>
      )}

      <div className="grid gap-1.5">
        <Label>QR code (optional)</Label>
        {!qrPreview && existingQr ? (
          <div className="flex items-center gap-4 rounded-2xl border border-primary/30 bg-background p-3">
            {existingQrUrl && <img src={existingQrUrl} alt="Current QR code" className="h-24 w-24 rounded-lg border border-border object-contain" />}
            <div className="text-sm">
              <p className="font-bold">Current QR code</p>
              <p className="text-muted-foreground">Remove it to upload a new one, or to use an automatic one.</p>
            </div>
            <Button type="button" variant="ghost" size="icon" className="ml-auto" onClick={() => setExistingQr(null)} aria-label="Remove QR code">
              <X />
            </Button>
          </div>
        ) : qrPreview ? (
          <div className="flex items-center gap-4 rounded-2xl border border-primary/30 bg-background p-3">
            <img src={qrPreview} alt="Uploaded QR code" className="h-24 w-24 rounded-lg border border-border object-contain" />
            <div className="text-sm">
              <p className="font-bold">{qrFile?.name}</p>
              <p className="text-muted-foreground">Teachers will see this QR code to scan.</p>
            </div>
            <Button type="button" variant="ghost" size="icon" className="ml-auto" onClick={clearQr} aria-label="Remove QR code">
              <X />
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f) void handleQrFile(f);
            }}
            className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-primary/50 bg-background px-4 py-6 text-center transition-colors hover:bg-accent"
          >
            <ImageUp className="h-6 w-6 text-primary" />
            <span className="font-bold">Upload a QR code image</span>
            <span className="text-xs text-muted-foreground">
              Click, drop an image here, or paste a screenshot (Ctrl+V / ⌘+V). If you skip it, we create one for you.
            </span>
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleQrFile(f);
          }}
        />
      </div>

      <div className="grid gap-2">
        <Label>Levels <span className="font-normal text-muted-foreground">(choose one or more)</span></Label>
        {(["yle", "suite"] as const).map((g) => (
          <div key={g} className="flex flex-wrap gap-2">
            <span className="w-full font-serif text-xs uppercase tracking-wider text-muted-foreground">
              {g === "yle" ? "Young Learners" : "Cambridge Suite"}
            </span>
            {LEVELS.filter((l) => l.group === g).map((l) => (
              <button key={l.id} type="button" aria-pressed={levels.includes(l.id)} onClick={() => setLevels((v) => toggle(v, l.id))} className={cn(chip, levels.includes(l.id) && chipOn)}>
                {l.name} <span className="font-normal opacity-70">{l.cefr}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="grid gap-2">
        <Label>Skills <span className="font-normal text-muted-foreground">(choose one or more)</span></Label>
        <div className="flex flex-wrap gap-2">
          {SKILLS.map((sk) => (
            <button key={sk.id} type="button" aria-pressed={skills.includes(sk.id)} onClick={() => setSkills((v) => toggle(v, sk.id))} className={cn(chip, skills.includes(sk.id) && chipOn)}>
              {sk.name}
            </button>
          ))}
        </div>
      </div>

      <ResourceTagsInput tags={tags} draft={tagDraft} onTagsChange={setTags} onDraftChange={setTagDraft} />

      <div className="grid gap-1.5">
        <Label htmlFor="r-desc">Description (optional)</Label>
        <Textarea
          id="r-desc"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What it's for and how to use it in class…"
        />
      </div>

      <Button type="submit" variant="popPrimary" size="lg" disabled={busy}>
        {editing ? <Save /> : <Plus />} {busy ? "Saving…" : editing ? "Save changes" : "Add to the catalogue"}
      </Button>
    </form>
  );
}
