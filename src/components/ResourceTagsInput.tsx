import { useId } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normaliseTags, TAG_SUGGESTIONS } from "@/lib/resource-tags";

export function ResourceTagsInput({ tags, draft, onTagsChange, onDraftChange }: {
  tags: string[];
  draft: string;
  onTagsChange: (tags: string[]) => void;
  onDraftChange: (draft: string) => void;
}) {
  const id = useId();
  function addDraft() {
    onTagsChange(normaliseTags([...tags, draft]));
    onDraftChange("");
  }
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>Topics &amp; Grammar <span className="font-normal text-muted-foreground">(optional)</span></Label>
      <div className="flex min-w-0 gap-2">
        <Input id={id} list={`${id}-suggestions`} value={draft} placeholder="e.g. Conditionals, Travel" className="min-w-0" onChange={(event) => onDraftChange(event.target.value)} onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            addDraft();
          }
        }} />
        <Button type="button" variant="outline" size="icon" aria-label="Add tag" title="Add tag" disabled={!draft.trim()} onClick={addDraft}><Plus /></Button>
      </div>
      <datalist id={`${id}-suggestions`}>{TAG_SUGGESTIONS.filter((tag) => !tags.some((value) => value.toLowerCase() === tag.toLowerCase())).map((tag) => <option key={tag} value={tag} />)}</datalist>
      {tags.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Selected tags">
        {tags.map((tag) => <li key={tag} className="flex min-w-0 max-w-full items-center gap-1 rounded border border-border bg-background pl-2 text-sm text-muted-foreground">
          <span className="break-words">{tag}</span>
          <Button type="button" size="icon" variant="ghost" className="size-7 shrink-0" aria-label={`Remove tag ${tag}`} title={`Remove ${tag}`} onClick={() => onTagsChange(tags.filter((value) => value !== tag))}><X className="size-3" /></Button>
        </li>)}
      </ul>}
    </div>
  );
}