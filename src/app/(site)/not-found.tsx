import Link from "next/link";
import { btn } from "@/components/site/ui-bits";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] items-center bg-ink pt-24">
      <div className="container-site">
        <p className="display text-[clamp(6rem,20vw,14rem)] leading-none text-brand">404</p>
        <h1 className="display mt-4 text-5xl text-white">Página não encontrada</h1>
        <p className="mt-4 max-w-lg text-mute">O endereço pode ter mudado. Volte para o início para ver modalidades, horários e como agendar sua visita.</p>
        <Link href="/" className={cn(btn.base, btn.primary, "mt-8")}>
          Ir para o início
        </Link>
      </div>
    </section>
  );
}
