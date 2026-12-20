import { ImageResponse } from "next/og";
import { academia } from "@/config/academia";
import { business, cityState } from "@/config/business";
import { publicSvg } from "@/lib/public-file";

export const alt = `${business.fullName} – ${cityState}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const { logo, cores, textos } = academia;
  const src = await publicSvg(logo.claro);
  const line = { fontSize: 112, fontWeight: 900, lineHeight: 1, letterSpacing: -3 } as const;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: cores.fundo, padding: 72, color: "#fff" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og só aceita <img> */}
          <img src={src} width={360} height={Math.round((360 * logo.altura) / logo.largura)} alt="" />
          <span style={{ fontSize: 18, color: cores.textoSuave, letterSpacing: 1 }}>{business.tagline.toUpperCase()}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={line}>{textos.ogLinha1}</span>
          <span style={{ ...line, color: cores.destaque }}>{textos.ogLinha2}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 32, fontSize: 22, color: "#d4d4d4", borderTop: `4px solid ${cores.destaque}`, paddingTop: 24 }}>
          <span>{`${business.address.street} · ${business.address.neighborhood} · ${cityState}`}</span>
          <span style={{ flexShrink: 0 }}>{`Nota ${business.google.rating.toLocaleString("pt-BR")} no Google`}</span>
        </div>
      </div>
    ),
    size,
  );
}
