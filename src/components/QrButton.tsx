import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Dialog } from "@astryxdesign/core/Dialog";
import { Skeleton } from "./ui";
import { Close, Download } from "./icons";

/** Opens a QR code for `path` that anyone can scan from the screen or download. */
export function QrButton({ path, title, fileName, className }: { path: string; title: string; fileName: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [png, setPng] = useState("");
  const url = `${window.location.origin}${path}`;

  useEffect(() => {
    if (!open) return;
    let live = true;
    QRCode.toDataURL(url, { width: 1024, margin: 2, errorCorrectionLevel: "M" })
      .then((data) => live && setPng(data))
      .catch(() => live && setPng(""));
    return () => {
      live = false;
    };
  }, [open, url]);

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)} className={className} icon={<QrIcon />} label="QR code" />
      <Dialog isOpen={open} onOpenChange={setOpen} width="min(calc(100vw - 32px), 24rem)" aria-label={title}>
        <div className="flex flex-col items-center gap-4 p-6">
          <div className="flex w-full items-start justify-between gap-3">
            <p className="text-[17px] font-semibold leading-snug">{title}</p>
            <IconButton variant="quiet" onClick={() => setOpen(false)} className="-mr-2 -mt-1 shrink-0" label="Close" icon={<Close size={18} />} />
          </div>
          {png ? (
            <img src={png} alt={`QR code for ${url}`} className="aspect-square w-full rounded-2xl bg-white p-2" />
          ) : (
            <div role="status" aria-label="Making QR code" className="w-full">
              <Skeleton className="aspect-square !h-auto w-full" />
            </div>
          )}
          <p className="text-center text-[14px] text-muted">Scan with your phone camera to open this page.</p>
          {png ? (
            <Button variant="primary" href={png} {...({ download: `${fileName}-qr.png` } as Record<string, string>)} width="100%" icon={<Download size={18} />} label="Download QR" />
          ) : (
            <Button variant="primary" isDisabled width="100%" icon={<Download size={18} />} label="Download QR" />
          )}
        </div>
      </Dialog>
    </>
  );
}

function QrIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" />
    </svg>
  );
}
