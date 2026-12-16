import { NextResponse } from "next/server";
import { configured, session } from "@/lib/db";
import { baseUrl } from "@/lib/model";
export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  const fail = () =>
    NextResponse.redirect(baseUrl() + "/admin/login?erro=link");
  if (!configured || !code || code.length > 1024) return fail();
  const db = await session();
  const { data, error } = await db.auth.exchangeCodeForSession(code);
  if (error || !data.user) return fail();
  const { data: access } = await db
    .from("admin_users")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!access) {
    await db.auth.signOut({ scope: "local" });
    return fail();
  }
  return NextResponse.redirect(baseUrl() + "/admin/recuperar");
}
