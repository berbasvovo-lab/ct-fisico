import { ImageResponse } from "next/og";
import { LogoMarkSvg } from "@/components/site/logo-badge";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#000" }}>
        <LogoMarkSvg size={160} ring={30} />
      </div>
    ),
    size,
  );
}
