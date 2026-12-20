import type { Metadata, Viewport } from "next";
import { Anton, Inter, Oswald } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { academia } from "@/config/academia";
import { business, siteUrl } from "@/config/business";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap", weight: ["400", "500", "600"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const { seo, cores, demonstracao } = academia;
const title = seo.titulo;
const description = seo.descricao;

/** Paleta da marca (academia.cores) → variáveis usadas em globals.css. */
const palette = {
  "--ink": cores.fundo,
  "--coal": cores.superficie,
  "--steel": cores.superficieClara,
  "--mute": cores.textoSuave,
  "--brand": cores.destaque,
  "--brand-strong": cores.destaqueForte,
  "--brand-deep": cores.destaqueEscuro,
  "--on-brand": cores.sobreDestaque,
} as React.CSSProperties;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${seo.sufixo}` },
  description,
  applicationName: business.fullName,
  keywords: seo.palavrasChave,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: business.fullName,
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
  // Enquanto for demonstração, os buscadores não devem indexar o site.
  robots: demonstracao ? { index: false, follow: false } : { index: true, follow: true },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: cores.fundo,
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${anton.variable} ${oswald.variable} ${inter.variable}`} style={palette}>
      <body>
        {children}
        <Toaster position="top-center" theme="dark" />
      </body>
    </html>
  );
}
