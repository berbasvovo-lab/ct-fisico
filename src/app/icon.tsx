import { ImageResponse } from "next/og";
import { LogoMarkSvg } from "@/components/site/logo-badge";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** Ícone a partir do selo oficial (versão simplificada, legível em tamanhos pequenos). */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LogoMarkSvg size={512} ring={36} />
      </div>
    ),
    size,
  );
}
