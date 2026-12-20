import { ImageResponse } from "next/og";
import { academia } from "@/config/academia";
import { publicSvg } from "@/lib/public-file";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** Gerado a partir de `academia.logo.icone`. */
export default async function Icon() {
  const src = await publicSvg(academia.logo.icone);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og só aceita <img> */}
        <img src={src} width={512} height={512} alt="" />
      </div>
    ),
    size,
  );
}
