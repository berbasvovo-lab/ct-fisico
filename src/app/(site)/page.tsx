import { getContent } from "@/lib/content/get-content";
import { Hero } from "@/components/site/hero";
import { About } from "@/components/site/about";
import { Modalities } from "@/components/site/modalities";
import { Plans } from "@/components/site/plans";
import { Wellhub } from "@/components/site/wellhub";
import { Quiz } from "@/components/site/quiz";
import { ModalityMarquee } from "@/components/site/marquee";
import { TrialSection } from "@/components/site/trial-form";
import { Teachers } from "@/components/site/teachers";
import { Reviews } from "@/components/site/reviews";
import { Hours } from "@/components/site/hours";
import { Location } from "@/components/site/location";
import { Faq } from "@/components/site/faq";
import { Contact } from "@/components/site/contact";
import { JsonLd, faqJsonLd } from "@/lib/seo";

export const revalidate = 300;

export default async function HomePage() {
  const content = await getContent();
  const { texts } = content;

  return (
    <>
      <JsonLd data={faqJsonLd(content)} />
      <Hero content={content} />
      <About content={content} />
      <ModalityMarquee modalities={content.modalities} />
      <Modalities modalities={content.modalities} />
      <Quiz modalities={content.modalities} />
      <Plans plans={content.plans} />
      <Wellhub accepted={texts.acceptsWellhub} />
      <TrialSection modalities={content.modalities} hours={content.hours} specialHours={content.specialHours} trialClassOffered={texts.trialClassOffered} />
      <Teachers teachers={content.teachers} />
      <Reviews rating={content.rating} reviews={content.reviews} />
      <Hours hours={content.hours} specialHours={content.specialHours} modalities={content.modalities} />
      <Location references={texts.locationReferences} parkingInfo={texts.parkingInfo} />
      <Faq faqs={content.faqs} />
      <Contact interests={[...content.modalities.map((m) => m.name), "Planos e valores", "Outro assunto"]} />
    </>
  );
}
