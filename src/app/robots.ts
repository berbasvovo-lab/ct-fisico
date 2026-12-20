import type { MetadataRoute } from "next";
import { academia } from "@/config/academia";
import { siteUrl } from "@/config/business";

export default function robots(): MetadataRoute.Robots {
  return {
    // O noindex da demonstração fica na página e no cabeçalho: se o acesso fosse
    // bloqueado aqui, os buscadores não conseguiriam ler essa instrução.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    ...(academia.demonstracao ? {} : { sitemap: `${siteUrl}/sitemap.xml` }),
    host: siteUrl,
  };
}
