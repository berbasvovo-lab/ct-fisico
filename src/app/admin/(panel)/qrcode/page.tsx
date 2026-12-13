import type { Metadata } from "next";
import { siteUrl } from "@/config/business";
import { PageTitle } from "../ui";
import { QrGenerator } from "./qr-generator";

export const metadata: Metadata = { title: "QR Code" };

export default function QrPage() {
  return (
    <>
      <PageTitle
        title="QR Code"
        description="Gere QR Codes para cartazes, fachada, panfletos e recepção. As visitas vindas deles aparecem como “qr” em Origem do tráfego."
      />
      <QrGenerator siteUrl={siteUrl} />
    </>
  );
}
