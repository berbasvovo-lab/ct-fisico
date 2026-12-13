import { ImageResponse } from "next/og";
import { business } from "@/config/business";
import { LogoMarkSvg } from "@/components/site/logo-badge";

export const alt = "CT Físico – Academia em Marília – SP";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#090909", padding: 72, color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", borderRadius: 9999, border: "3px solid #fff" }}>
            <LogoMarkSvg size={92} ring={34} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 38, fontWeight: 800, letterSpacing: 1 }}>CT FÍSICO</span>
            <span style={{ fontSize: 20, color: "#b5b5b5", letterSpacing: 4 }}>CENTRO DE TREINAMENTO</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 96, fontWeight: 900, lineHeight: 1, letterSpacing: -2 }}>SEU PRÓXIMO NÍVEL</span>
          <span style={{ fontSize: 96, fontWeight: 900, lineHeight: 1, letterSpacing: -2, color: "#e50914" }}>COMEÇA AQUI.</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 32, fontSize: 22, color: "#d4d4d4", borderTop: "4px solid #e50914", paddingTop: 24 }}>
          <span>
            {`${business.address.street} · ${business.address.neighborhood} · Marília – SP`}
          </span>
          <span style={{ flexShrink: 0 }}>
            Nota {business.google.rating.toFixed(1).replace(".", ",")} no Google
          </span>
        </div>
      </div>
    ),
    size,
  );
}
