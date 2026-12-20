import type { MetadataRoute } from "next";
import { academia } from "@/config/academia";
import { business } from "@/config/business";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: business.fullName,
    short_name: business.name,
    description: academia.seo.descricao,
    start_url: "/",
    display: "standalone",
    background_color: academia.cores.fundo,
    theme_color: academia.cores.fundo,
    lang: "pt-BR",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
