"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { Field, fieldClass } from "@/components/site/form-fields";
import { adminBtn, Card } from "../ui";
import { cn } from "@/lib/utils";
import { business } from "@/config/business";

const TARGETS = [
  { value: "/", label: "Página inicial" },
  { value: "/#agendar", label: "Agendar visita" },
  { value: "/#planos", label: "Planos" },
  { value: "/#horarios", label: "Horários" },
  { value: "/indique", label: "Indique um amigo" },
  { value: "/campanhas", label: "Campanhas" },
];

export function QrGenerator({ siteUrl }: { siteUrl: string }) {
  const [target, setTarget] = useState("/");
  const [place, setPlace] = useState("recepcao");
  const [svg, setSvg] = useState("");

  const url = useMemo(() => {
    const [path, hash] = target.split("#");
    const u = new URL(path || "/", siteUrl);
    u.searchParams.set("src", "qr");
    const tag = place.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (tag) u.searchParams.set("utm_content", tag);
    if (hash) u.hash = hash;
    return u.toString();
  }, [target, place, siteUrl]);

  useEffect(() => {
    QRCode.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: "#090909", light: "#ffffff" } }).then(setSvg);
  }, [url]);

  const downloadPng = async () => {
    const data = await QRCode.toDataURL(url, { width: 1200, margin: 2, errorCorrectionLevel: "M" });
    const a = document.createElement("a");
    a.href = data;
    a.download = `qrcode-${business.fileId}-${place || "site"}.png`;
    a.click();
  };
  const downloadSvg = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = `qrcode-${business.fileId}-${place || "site"}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="grid max-w-4xl gap-8 md:grid-cols-[1fr_18rem]">
      <Card className="space-y-5">
        <Field id="qr-target" label="Destino">
          <select id="qr-target" className={fieldClass} value={target} onChange={(e) => setTarget(e.target.value)}>
            {TARGETS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="qr-place" label="Onde será colocado" hint="Ex.: fachada, panfleto-dezembro. Ajuda a saber qual QR Code trouxe mais visitas.">
          <input id="qr-place" className={fieldClass} value={place} onChange={(e) => setPlace(e.target.value)} />
        </Field>
        <p className="break-all text-sm text-mute">{url}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={downloadPng} className={cn(adminBtn.base, adminBtn.primary)}>
            <Download className="size-4" aria-hidden /> Baixar PNG
          </button>
          <button type="button" onClick={downloadSvg} disabled={!svg} className={cn(adminBtn.base, adminBtn.ghost)}>
            <Download className="size-4" aria-hidden /> Baixar SVG (gráfica)
          </button>
        </div>
      </Card>
      <div className="self-start bg-white p-3">
        {svg ? <div role="img" aria-label={`QR Code para ${url}`} dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="aspect-square" />}
      </div>
    </div>
  );
}
