import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url && key) {
    const db = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(changes, headers) {
          for (const c of changes) request.cookies.set(c.name, c.value);
          response = NextResponse.next({ request });
          for (const c of changes)
            response.cookies.set(c.name, c.value, {
              ...c.options,
              httpOnly: true,
              sameSite: "lax",
              secure: request.nextUrl.protocol === "https:",
            });
          for (const [k, v] of Object.entries(headers || {}))
            response.headers.set(k, v);
        },
      },
    });
    await db.auth.getClaims();
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = { matcher: ["/admin/:path*"] };
