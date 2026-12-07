import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@astryxdesign/core/Button";
import { Download } from "@/components/icons";
import { Skeleton } from "@/components/ui";
import { toast } from "./toast";
import { Modal } from "./ui";

/** Button that opens a QR code for a public page, ready to download for posters and slides. */
export function QrButton({ path, title, fileName }: { path: string; title: string; fileName: string }) {
  const [open, setOpen] = useState(false);
  const [png, setPng] = useState("");
  const url = `${window.location.origin}${path}`;

  useEffect(() => {
    if (!open) return;
    let live = true;
    QRCode.toDataURL(url, { width: 1024, margin: 2, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#ffffff" } })
      .then((data) => live && setPng(data))
      .catch(() => toast.error("Couldn't make the QR code."));
    return () => {
      live = false;
    };
  }, [open, url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy. Select the link and copy it.");
    }
  };

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} label="QR code" />
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        description="Scan to open the page. Download it for posters, slides or WhatsApp."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => void copy()} label="Copy link" />
            {png ? (
              <Button
                variant="primary"
                size="sm"
                href={png}
                {...({ download: `${fileName}-qr.png` } as Record<string, string>)}
                icon={<Download size={16} />}
                label="Download PNG"
              />
            ) : (
              <Button variant="primary" size="sm" isDisabled icon={<Download size={16} />} label="Download PNG" />
            )}
          </>
        }
      >
        <div className="flex flex-col items-center gap-3">
          {png ? (
            <img src={png} alt={`QR code for ${url}`} className="aspect-square w-full max-w-[300px] rounded-2xl bg-white p-2" />
          ) : (
            <div role="status" aria-label="Making QR code" className="w-full max-w-[300px]">
              <Skeleton className="aspect-square !h-auto w-full" />
            </div>
          )}
          <p className="break-all text-center font-mono text-[13px] text-muted">{url}</p>
        </div>
      </Modal>
    </>
  );
}
