"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { baseUrl } from "@/lib/model";
import { session, configured, requireAdmin } from "@/lib/db";
export async function login(form: FormData) {
  const email = z
    .email()
    .max(254)
    .safeParse(String(form.get("email")).trim());
  const password = String(form.get("password") || "");
  if (!configured || !email.success || !password || password.length > 256)
    redirect("/admin/login?erro=login");
  const db = await session();
  const { data, error } = await db.auth.signInWithPassword({
    email: email.data,
    password,
  });
  if (error || !data.user) redirect("/admin/login?erro=login");
  const { data: access } = await db
    .from("admin_users")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!access) {
    await db.auth.signOut({ scope: "local" });
    redirect("/admin/login?erro=login");
  }
  redirect("/admin");
}
export async function logout() {
  if (configured) await (await session()).auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
export async function resetEmail(form: FormData) {
  const email = z
    .email()
    .max(254)
    .safeParse(String(form.get("email")).trim());
  if (configured && email.success)
    await (
      await session()
    ).auth.resetPasswordForEmail(email.data, {
      redirectTo: baseUrl() + "/admin/confirmar",
    });
  redirect("/admin/login?aviso=enviado");
}
export async function newPassword(form: FormData) {
  const db = await requireAdmin();
  const password = String(form.get("password") || "");
  if (
    password.length < 12 ||
    password.length > 128 ||
    password !== form.get("confirm")
  )
    redirect("/admin/recuperar?erro=senha");
  const { error } = await db.auth.updateUser({ password });
  if (error) redirect("/admin/recuperar?erro=senha");
  await db.auth.signOut();
  redirect("/admin/login?aviso=alterada");
}
