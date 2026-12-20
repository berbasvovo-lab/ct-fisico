import type { Metadata } from "next";
import { business } from "@/config/business";

export const metadata: Metadata = {
  title: { default: "Painel", template: `%s | Painel ${business.name}` },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
