import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured, sessionClient } from "@/lib/supabase/clients";

/**
 * Garante usuário autenticado E cadastrado em public.admins.
 * Use no início de toda página e Server Action do painel.
 */
export async function requireAdmin() {
  if (!isSupabaseConfigured) redirect("/admin/configurar");
  const db = await sessionClient();
  if (!db) redirect("/admin/configurar");

  const { data: userData } = await db.auth.getUser();
  if (!userData.user) redirect("/admin/login");

  const { data: isAdmin, error } = await db.rpc("is_admin");
  if (error || !isAdmin) redirect("/admin/login?erro=sem-permissao");

  return { db, user: userData.user };
}
