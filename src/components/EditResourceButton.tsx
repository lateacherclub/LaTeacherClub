import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AddLinkForm } from "./AddLinkForm";
import type { ResourceRow } from "@/lib/queries";

export function EditResourceButton({ resource, open: controlledOpen, onOpenChange, hideTrigger = false }: {
  resource: ResourceRow;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  return (
    <>
      {!hideTrigger && <Button size="sm" variant="outline" onClick={() => setOpen(true)} aria-label={`Edit ${resource.title}`}>
        <Pencil /> Edit
      </Button>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto bg-card">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Edit link</DialogTitle>
            <DialogDescription>Change anything and save. No need to delete it.</DialogDescription>
          </DialogHeader>
          {open && <AddLinkForm resource={resource} onAdded={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
