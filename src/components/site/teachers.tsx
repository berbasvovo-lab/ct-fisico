import { UserRound } from "lucide-react";
import type { Teacher } from "@/lib/content/types";
import { Img as Image } from "./img";
import { SectionHeading } from "./ui-bits";

/** Só aparece quando há professores publicados (cadastro e autorização da academia). */
export function Teachers({ teachers }: { teachers: Teacher[] }) {
  if (!teachers.length) return null;
  return (
    <section id="professores" aria-labelledby="professores-title" className="bg-ink py-24 md:py-32">
      <div className="container-site">
        <SectionHeading id="professores-title" title="Professores" intro="Profissionais que acompanham o seu treino." />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((t) => (
            <li key={t.id} className="flex flex-col border border-white/10 bg-coal">
              <div className="relative aspect-[4/5] bg-steel">
                {t.photoUrl ? (
                  <Image src={t.photoUrl} alt={`Foto de ${t.name}`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                ) : (
                  <UserRound className="absolute inset-0 m-auto size-20 text-white/20" aria-hidden />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <h3 className="display text-3xl text-white">{t.name}</h3>
                {t.education ? <p className="text-white/90">{t.education}</p> : null}
                {t.registry ? <p className="text-sm text-mute">{t.registry}</p> : null}
                {t.specialties.length ? (
                  <ul className="flex flex-wrap gap-2" aria-label="Especialidades">
                    {t.specialties.map((s) => (
                      <li key={s} className="sub border border-white/15 px-2 py-1 text-xs uppercase tracking-wider text-white">
                        {s}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {t.bio ? <p className="text-mute">{t.bio}</p> : null}
                {t.schedule ? <p className="mt-auto pt-2 text-sm text-white">Atendimento: <span className="text-mute">{t.schedule}</span></p> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
