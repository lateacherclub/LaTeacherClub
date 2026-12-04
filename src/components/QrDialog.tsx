import { useEffect, useState } from "react";
import { Download, QrCode, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { downloadDataUrl, makeQrDataUrl, slugify } from "@/lib/qr";
import { signedQrUrl } from "@/lib/qr-upload";

async function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

/** Shows the uploaded QR image when there is one, otherwise generates a QR for the link. */
export function QrDialog({ url, title, qrPath, onProject }: { url: string; title: string; qrPath?: string | null; onProject?: () => void }) {
  const [open, setOpen] = useState(false);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [ext, setExt] = useState("png");

  useEffect(() => {
    if (!open || dataUrl) return;
    let cancelled = false;
    (async () => {
      if (qrPath) {
        const signed = await signedQrUrl(qrPath);
        if (signed) {
          const res = await fetch(signed);
          if (res.ok) {
            const blob = await res.blob();
            const d = await blobToDataUrl(blob);
            if (!cancelled) {
              setExt(qrPath.split(".").pop() || "png");
              setDataUrl(d);
            }
            return;
          }
        }
      }
      const generated = await makeQrDataUrl(url);
      if (!cancelled) setDataUrl(generated);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, url, qrPath, dataUrl]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`QR code for ${title}`}>
          <QrCode /> QR
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm bg-card">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Scan to open</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>
        <div className="flex aspect-square items-center justify-center rounded-2xl border border-border bg-card p-3">
          {dataUrl ? (
            <img src={dataUrl} alt={`QR code for ${title}`} className="h-full w-full object-contain" />
          ) : (
            <span className="text-sm text-muted-foreground">Loading…</span>
          )}
        </div>
        <p className="break-all text-xs text-muted-foreground">{url}</p>
        {onProject && <Button variant="outline" onClick={() => { setOpen(false); onProject(); }}><Monitor /> Project in classroom</Button>}
        <Button
          variant="popPrimary"
          disabled={!dataUrl}
          onClick={() => dataUrl && downloadDataUrl(dataUrl, `qr-${slugify(title)}.${ext}`)}
        >
          <Download /> Download QR image
        </Button>
      </DialogContent>
    </Dialog>
  );
}
