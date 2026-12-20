import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function PageHero({ title, intro, crumbs }: { title: string; intro?: string; crumbs: { href?: string; label: string }[] }) {
  return (
    <section className="border-b border-white/10 bg-coal pb-14 pt-32 md:pb-20 md:pt-40">
      <div className="container-site">
        <nav aria-label="Você está em" className="mb-6 text-sm text-mute">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:text-white">
                Início
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1">
                <ChevronRight className="size-3.5" aria-hidden />
                {c.href ? (
                  <Link href={c.href} className="hover:text-white">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-white">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="display max-w-4xl text-[clamp(3rem,9vw,7rem)] text-white">{title}</h1>
        {intro ? <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mute">{intro}</p> : null}
      </div>
    </section>
  );
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="border-l-4 border-brand bg-coal p-8 md:p-12">
      <p className="display text-3xl text-white md:text-4xl">{title}</p>
      <p className="mt-3 max-w-xl text-mute">{text}</p>
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
