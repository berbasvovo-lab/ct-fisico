import Image from "next/image";
import { academia } from "@/config/academia";
import { business } from "@/config/business";
import { cn } from "@/lib/utils";

/**
 * Logotipo da academia (`academia.logo`) com a assinatura embaixo. Se um
 * arquivo for informado no painel (Textos → Logo oficial), ele é usado no lugar.
 */
export function Logo({ logoUrl, className }: { logoUrl?: string; className?: string }) {
  const { claro, largura, altura } = academia.logo;
  return (
    <span role="img" aria-label={`${business.name} – ${business.tagline}`} className={cn("inline-flex flex-col leading-none", className)}>
      <Image
        src={logoUrl || claro}
        alt=""
        width={largura}
        height={altura}
        unoptimized
        priority
        className="h-7 w-auto object-contain object-left md:h-8"
      />
      <span aria-hidden className="sub mt-1.5 whitespace-nowrap text-[8.5px] font-medium uppercase tracking-[0.06em] text-white md:text-[9.5px]">
        {business.tagline}
      </span>
    </span>
  );
}
