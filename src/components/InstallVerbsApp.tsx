import { useEffect, useState } from "react";
import { Smartphone, Share, MoreVertical, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { makeQrDataUrl } from "@/lib/qr";

export const VERBS_APP_URL = "https://learn-your-irregulars-lateacherclub.lovable.app/";

type Device = "ios" | "android" | "desktop";

export function InstallVerbsApp({ variant = "outline", className }: { variant?: "outline" | "pop" | "secondary"; className?: string }) {
  const [open, setOpen] = useState(false);
  const [device, setDevice] = useState<Device>("desktop");
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    setDevice(ios ? "ios" : /Android/i.test(ua) ? "android" : "desktop");
    makeQrDataUrl(VERBS_APP_URL, 480).then(setQr);
  }, [open]);

  const show = (d: Device) => device === d || device === "desktop";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" variant={variant} className={className}>
          <Smartphone className="h-4 w-4" /> Install as app
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Get Learn Your Irregulars on your device</DialogTitle>
          <DialogDescription>Add the app icon to your home screen. No app store needed.</DialogDescription>
        </DialogHeader>

        {device === "desktop" && qr && (
          <div className="text-center">
            <img src={qr} alt="QR code to open Learn Your Irregulars" className="mx-auto h-44 w-44 rounded-xl border border-border" />
            <p className="mt-2 text-sm text-muted-foreground">Scan with your phone camera to open the app, then follow the steps below.</p>
          </div>
        )}

        <div className="space-y-4 text-sm">
          {show("ios") && (
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="font-bold text-foreground">iPhone / iPad (Safari)</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                <li>Open the app in Safari.</li>
                <li>Tap <Share className="inline h-4 w-4 align-text-bottom" /> <b>Share</b>.</li>
                <li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li>
              </ol>
            </div>
          )}
          {show("android") && (
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="font-bold text-foreground">Android (Chrome)</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                <li>Open the app in Chrome.</li>
                <li>Tap <MoreVertical className="inline h-4 w-4 align-text-bottom" /> <b>menu</b>.</li>
                <li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li>
              </ol>
            </div>
          )}
        </div>

        <Button asChild size="lg">
          <a href={VERBS_APP_URL} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" /> Open the app
          </a>
        </Button>
      </DialogContent>
    </Dialog>
  );
}
