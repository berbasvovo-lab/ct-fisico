import type { Metadata, Viewport } from "next";
import { Anton, Archivo_Black, Inter, Oswald } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { business, siteUrl } from "@/config/business";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap", weight: ["400", "500", "600"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
/** Fonte usada só nos textos do selo (logo), próxima da tipografia original. */
const brand = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-brand", display: "swap" });

const title = "CT Físico | Academia em Marília – SP, no Jardim Morumbi";
const description =
  "Academia CT Físico em Marília: musculação, Funcional, Fitdance, G.A.P e Ritbox na Av. Maria Fernandes Cavalari, 2022 – Jardim Morumbi. Aberta de segunda a sexta das 5h às 22h.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | CT Físico Marília" },
  description,
  applicationName: business.name,
  keywords: [
    "academia em Marília", "academia Marília SP", "academia Jardim Morumbi Marília", "musculação em Marília",
    "CT Físico Marília", "academia perto de mim", "academia para iniciantes em Marília", "funcional Marília", "fitdance Marília",
  ],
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
  robots: { index: true, follow: true },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#090909",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${anton.variable} ${oswald.variable} ${inter.variable} ${brand.variable}`}>
      <body>
        {children}
        <Toaster position="top-center" theme="dark" />
      </body>
    </html>
  );
}
