import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** SVG da pasta public como data URI (para as imagens geradas com next/og). */
export async function publicSvg(src: string) {
  const file = await readFile(path.join(process.cwd(), "public", src));
  return `data:image/svg+xml;base64,${file.toString("base64")}`;
}
