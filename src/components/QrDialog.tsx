import { useEffect, useState } from "react";
import { Download, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { downloadDataUrl, makeQrDataUrl, slugify } from "@/lib/qr";

export function QrDialog({ url, title }: { url: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open || dataUrl) return;
    makeQrDataUrl(url).then(setDataUrl);
  }, [open, url, dataUrl]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Código QR de ${title}`}>
          <QrCode /> QR
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm bg-card">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Código QR</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>
        <div className="flex aspect-square items-center justify-center rounded-2xl border border-border bg-card p-3">
          {dataUrl ? (
            <img src={dataUrl} alt={`Código QR para ${title}`} className="h-full w-full" />
          ) : (
            <span className="text-sm text-muted-foreground">Generando…</span>
          )}
        </div>
        <p className="break-all text-xs text-muted-foreground">{url}</p>
        <Button
          variant="popPrimary"
          disabled={!dataUrl}
          onClick={() => dataUrl && downloadDataUrl(dataUrl, `qr-${slugify(title)}.png`)}
        >
          <Download /> Descargar PNG
        </Button>
      </DialogContent>
    </Dialog>
  );
}
