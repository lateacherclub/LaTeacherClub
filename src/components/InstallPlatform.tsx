import { useEffect, useState } from "react";
import { Download, Share, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function InstallPlatform() {
  const [deferred, setDeferred] = useState<PromptEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) setInstalled(true);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as PromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  async function install() {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
    } else setOpen(true);
  }

  return (
    <>
      <Button size="lg" variant="popCard" onClick={install}>
        <Download /> Install the platform
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Install La Teacher Club</DialogTitle>
            <DialogDescription>Open it from your desktop or home screen like any other app.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="font-bold">Computer (Chrome or Edge)</p>
              <p className="mt-1 text-muted-foreground">Click the install icon at the right of the address bar, or open the browser menu and choose <b>Install La Teacher Club</b>.</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="font-bold">Mac (Safari)</p>
              <p className="mt-1 text-muted-foreground">Choose <b>File → Add to Dock</b>.</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="font-bold">iPhone / iPad</p>
              <p className="mt-1 text-muted-foreground">Tap <Share className="inline h-4 w-4" /> <b>Share</b> → <b>Add to Home Screen</b>.</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="font-bold">Android</p>
              <p className="mt-1 text-muted-foreground">Tap <MoreVertical className="inline h-4 w-4" /> → <b>Install app</b>.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
