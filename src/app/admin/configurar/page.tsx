import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/clients";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = { title: "Configurar painel" };

export default function ConfigurePage() {
  if (isSupabaseConfigured) redirect("/admin");
  return (
    <main className="min-h-svh bg-ink px-5 py-16">
      <div className="mx-auto max-w-2xl">
        <Logo />
        <h1 className="display mt-10 text-5xl text-white">Painel ainda não configurado</h1>
        <p className="mt-4 text-lg text-mute">
          O painel administrativo usa o Supabase para login e para guardar planos, horários, fotos e solicitações. Enquanto ele não está configurado, o site público funciona
          com o conteúdo padrão e os formulários enviam tudo pelo WhatsApp.
        </p>
        <ol className="mt-10 list-decimal space-y-4 pl-6 text-white/90 marker:text-brand">
          <li>Crie um projeto gratuito em supabase.com.</li>
          <li>
            No SQL Editor, execute o arquivo <code className="bg-coal px-1.5 py-0.5">supabase/migrations/0001_init.sql</code>.
          </li>
          <li>
            Copie <code className="bg-coal px-1.5 py-0.5">.env.example</code> para <code className="bg-coal px-1.5 py-0.5">.env.local</code> e preencha a URL e a chave
            pública (anon) do projeto.
          </li>
          <li>Crie o usuário do proprietário em Authentication → Users e cadastre-o como administrador (instruções no README).</li>
          <li>Reinicie o servidor e acesse /admin/login.</li>
        </ol>
        <p className="mt-10">
          <Link href="/" className="text-white underline underline-offset-4">
            Voltar para o site
          </Link>
        </p>
      </div>
    </main>
  );
}
