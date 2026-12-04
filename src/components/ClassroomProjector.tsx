import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ExternalLink, Maximize, Minimize, Monitor, QrCode, Timer, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { TimerControls } from "./ClassroomTimer";
import { makeQrDataUrl } from "@/lib/qr";
import { signedQrUrl } from "@/lib/qr-upload";

export function ClassroomProjector({ open, onOpenChange, url, title, qrPath, embed }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  title: string;
  qrPath?: string | null;
  embed?: string | null;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [mode, setMode] = useState<"qr" | "presentation">("qr");
  const [showTimer, setShowTimer] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open) return;
    setMode("qr");
    setQr(null);
    setError(false);
    let cancelled = false;
    (async () => {
      let image: string | null = null;
      if (qrPath) {
        try { image = await signedQrUrl(qrPath); } catch { /* Fall back to the actual resource link. */ }
      }
      image ??= await makeQrDataUrl(url);
      if (!cancelled) setQr(image);
    })().catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [open, url, qrPath, attempt]);
  useEffect(() => {
    const change = () => setFullscreen(document.fullscreenElement === surface.current && surface.current !== null);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (surface.current?.requestFullscreen) await surface.current.requestFullscreen();
      else toast.info("Fullscreen is not supported in this browser. Classroom view is still available.");
    } catch { toast.info("Fullscreen is unavailable. Classroom view is still available."); }
  }
  function close(next: boolean) {
    if (!next && document.fullscreenElement === surface.current) void document.exitFullscreen().catch(() => undefined);
    onOpenChange(next);
  }
  return <DialogPrimitive.Root open={open} onOpenChange={close}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background" />
      <DialogPrimitive.Content ref={surface} aria-describedby={undefined} className="fixed inset-0 z-50 flex h-dvh w-full flex-col overflow-y-auto bg-background text-foreground outline-none" onPointerDownOutside={event => event.preventDefault()}>
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-3"><Logo className="size-10 shrink-0" /><span className="font-serif text-lg font-bold text-primary">La Teacher Club</span></div>
          <div className="flex flex-wrap items-center gap-1">
            <Button variant={mode === "qr" ? "secondary" : "ghost"} size="icon" aria-label="Show classroom QR" title="QR code" onClick={() => setMode("qr")}><QrCode /></Button>
            {embed && <Button variant={mode === "presentation" ? "secondary" : "ghost"} size="icon" aria-label="Show presentation" title="Presentation" onClick={() => setMode("presentation")}><Monitor /></Button>}
            <Button variant={showTimer ? "secondary" : "ghost"} size="icon" aria-label="Show classroom timer" aria-pressed={showTimer} title="Timer" onClick={() => setShowTimer(!showTimer)}><Timer /></Button>
            <Button size="icon" variant="ghost" aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} title={fullscreen ? "Exit fullscreen" : "Fullscreen"} onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize /> : <Maximize />}</Button>
            <DialogPrimitive.Close asChild><Button size="icon" variant="ghost" aria-label="Close classroom projection" title="Close"><X /></Button></DialogPrimitive.Close>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-6 px-4 py-6 sm:px-8">
          <DialogPrimitive.Title className="mx-auto w-full max-w-5xl break-words text-center font-serif text-2xl font-bold text-primary sm:text-4xl">{title}</DialogPrimitive.Title>
          <div className={`grid min-h-0 flex-1 items-center gap-6 ${showTimer ? "min-[700px]:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_320px]" : "grid-cols-1"}`}>
            {mode === "presentation" && embed ? <iframe src={embed} title={title} allow="fullscreen" allowFullScreen className="h-[65dvh] min-h-64 w-full border-0 bg-card" /> : <div className="flex min-w-0 flex-col items-center gap-4">
              <p className="text-lg font-semibold text-muted-foreground">Scan to open</p>
              {qr ? <img src={qr} alt={`QR code for ${title}`} onError={() => { setQr(null); setError(true); }} className="aspect-square w-full max-w-[min(55dvh,560px)] object-contain" /> : <div className="flex aspect-square w-full max-w-[min(55dvh,560px)] items-center justify-center bg-card" role="status">{error ? <Button variant="outline" onClick={() => setAttempt(attempt + 1)}>Retry QR code</Button> : "Loading…"}</div>}
            </div>}
            {showTimer && <div className="min-w-0 border-t border-border py-6 min-[700px]:border-t-0 min-[700px]:border-l min-[700px]:pl-6"><TimerControls compact /></div>}
          </div>
          <div className="flex shrink-0 justify-center"><Button asChild variant="outline"><a href={url} target="_blank" rel="noreferrer"><ExternalLink />Open activity in new tab</a></Button></div>
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}