import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AddLinkForm } from "./AddLinkForm";
import type { ResourceRow } from "@/lib/queries";

export function EditResourceButton({ resource }: { resource: ResourceRow }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)} aria-label={`Edit ${resource.title}`}>
        <Pencil /> Edit
      </Button>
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
