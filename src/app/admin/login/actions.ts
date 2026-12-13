"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/clients";

const schema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

export async function signIn(_prev: { error: string } | null, formData: FormData) {
  const parsed = schema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Informe e-mail e senha válidos." };

  const db = await sessionClient();
  if (!db) return { error: "Supabase não configurado." };

  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) return { error: "E-mail ou senha incorretos." };

  const { data: isAdmin } = await db.rpc("is_admin");
  if (!isAdmin) {
    await db.auth.signOut();
    return { error: "Este usuário não tem acesso ao painel. Peça para ser cadastrado como administrador." };
  }
  redirect("/admin");
}

export async function signOut() {
  const db = await sessionClient();
  await db?.auth.signOut();
  redirect("/admin/login");
}
