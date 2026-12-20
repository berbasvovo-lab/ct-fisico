import Link from "next/link";
import { btn } from "@/components/site/ui-bits";
import { Logo } from "@/components/site/logo";
import { business } from "@/config/business";
import { cn } from "@/lib/utils";

export default function RootNotFound() {
  return (
    <main className="flex min-h-svh items-center bg-ink py-16">
      <div className="container-site">
        <Link href="/" aria-label={`${business.name} — página inicial`}>
          <Logo />
        </Link>
        <p className="display mt-12 text-[clamp(6rem,20vw,14rem)] leading-none text-brand">404</p>
        <h1 className="display mt-4 text-5xl text-white">Página não encontrada</h1>
        <p className="mt-4 max-w-lg text-mute">O endereço pode ter mudado. Volte para o início para ver modalidades, horários e como agendar sua visita.</p>
        <Link href="/" className={cn(btn.base, btn.primary, "mt-8")}>
          Ir para o início
        </Link>
      </div>
    </main>
  );
}
