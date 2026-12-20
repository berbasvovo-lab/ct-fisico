import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { RESOURCES } from "@/lib/admin/resources";
import { signOut } from "../login/actions";
import { AdminNav } from "./admin-nav";
import { business } from "@/config/business";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();

  const groups = [
    {
      title: "Acompanhamento",
      items: [
        { href: "/admin", label: "Visão geral" },
        { href: "/admin/solicitacoes", label: "Visitas e aulas" },
        { href: "/admin/interessados", label: "Interessados" },
      ],
    },
    {
      title: "Conteúdo do site",
      items: [
        { href: "/admin/textos", label: "Textos e nota Google" },
        { href: "/admin/horarios", label: "Horários" },
        ...RESOURCES.filter((r) => !["cupons", "campanhas", "blog", "eventos", "avisos"].includes(r.slug)).map((r) => ({ href: `/admin/${r.slug}`, label: r.title })),
      ],
    },
    {
      title: "Marketing",
      items: [
        ...RESOURCES.filter((r) => ["campanhas", "cupons", "avisos", "blog", "eventos"].includes(r.slug)).map((r) => ({ href: `/admin/${r.slug}`, label: r.title })),
        { href: "/admin/qrcode", label: "QR Code" },
      ],
    },
  ];

  return (
    <div className="min-h-svh bg-ink text-white lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="border-b border-white/10 bg-coal lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-5">
          <Link href="/admin" className="display text-2xl">
            {business.name} <span className="text-brand">·</span> Painel
          </Link>
        </div>
        <AdminNav groups={groups} />
        <div className="space-y-3 border-t border-white/10 px-5 py-5 text-sm">
          <p className="truncate text-mute" title={user.email ?? ""}>
            {user.email}
          </p>
          <Link href="/" target="_blank" className="flex items-center gap-2 text-white/80 hover:text-white">
            <ExternalLink className="size-4" aria-hidden /> Ver site
          </Link>
          <form action={signOut}>
            <button type="submit" className="flex items-center gap-2 text-white/80 hover:text-white">
              <LogOut className="size-4" aria-hidden /> Sair
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
