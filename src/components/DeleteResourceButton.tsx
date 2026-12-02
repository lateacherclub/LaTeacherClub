import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { QR_BUCKET } from "@/lib/qr-upload";
import { resourcesQuery, type ResourceRow } from "@/lib/queries";

/** Any editor (admin or teacher) can delete a link; RLS can_edit() enforces it. */
export function DeleteResourceButton({ resource, open: controlledOpen, onOpenChange, hideTrigger = false }: {
  resource: ResourceRow;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const queryClient = useQueryClient();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      const { error } = await supabase.from("resources").delete().eq("id", resource.id).select("id").single();
      if (error) throw new Error(error.message);
      if (resource.qr_image_url) {
        const qr = await supabase.storage.from(QR_BUCKET).remove([resource.qr_image_url]);
        if (qr.error) toast.warning("Link deleted, but its QR image could not be removed");
      }
      setOpen(false);
      toast.success("Link deleted");
      await queryClient.invalidateQueries({ queryKey: resourcesQuery.queryKey });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the link");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!hideTrigger && <Button size="sm" variant="ghost" onClick={() => setOpen(true)} aria-label={`Delete ${resource.title}`}>
        <Trash2 /> Delete
      </Button>}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif">Delete this link?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{resource.title}&rdquo; will be removed from the platform. The original presentation and your Google Drive files are not affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                void remove();
              }}
            >
              <Trash2 /> Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
