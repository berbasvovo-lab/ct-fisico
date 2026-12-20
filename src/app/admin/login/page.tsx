import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { Logo } from "@/components/site/logo";
import { business } from "@/config/business";

export const metadata: Metadata = { title: "Entrar no painel", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  return (
    <main className="grid min-h-svh place-items-center bg-ink px-5 py-16">
      <div className="w-full max-w-sm">
        <Logo />
        <h1 className="display mt-10 text-5xl text-white">Painel</h1>
        <p className="mt-2 text-mute">Acesso restrito à administração da {business.name}.</p>
        {erro === "sem-permissao" ? (
          <p role="alert" className="mt-6 border-l-4 border-brand bg-coal p-4 text-sm text-white">
            Sua conta não tem permissão de administrador.
          </p>
        ) : null}
        <LoginForm />
      </div>
    </main>
  );
}
