import { getContent } from "@/lib/content/get-content";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { WhatsappFab } from "@/components/site/whatsapp-fab";
import { MobileBar } from "@/components/site/mobile-bar";
import { ConsentManager } from "@/components/site/consent";
import { AnnouncementBar } from "@/components/site/announcement-bar";
import { JsonLd, gymJsonLd } from "@/lib/seo";
import { buildNav } from "@/lib/nav";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  const nav = buildNav(content.teachers.length);
  return (
    <>
      <JsonLd data={gymJsonLd(content)} />
      <Header nav={nav} logoUrl={content.texts.logoUrl} top={<AnnouncementBar announcements={content.announcements} specialHours={content.specialHours} />} />
      <main id="conteudo">{children}</main>
      <Footer content={content} nav={nav} />
      <WhatsappFab />
      <MobileBar />
      <ConsentManager />
    </>
  );
}
