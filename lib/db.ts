import "server-only";
import { annotateMedia, sourceTables } from "./media";
import { safeTheme } from "./theme-schema";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { defaults, lists, type Site, type List } from "./model";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured = !!(url && key);
export const publicDb = () =>
  createClient(url!, key!, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (url, opts) => fetch(url, { ...opts, cache: "no-store" }),
    },
  });
export async function session() {
  const jar = await cookies();
  return createServerClient(url!, key!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(changes) {
        try {
          for (const { name, value, options } of changes)
            jar.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: "lax",
              secure: urlLocal() ? false : true,
            });
        } catch {
          /* Em Server Components, a atualização fica a cargo do proxy. */
        }
      },
    },
  });
}
function urlLocal() {
  return (
    (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("http://localhost") ||
    process.env.NODE_ENV === "development"
  );
}
export const admin = cache(async () => {
  if (!configured) return null;
  const db = await session();
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user) return null;
  const { data } = await db
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  return data ? db : null;
});
export async function requireAdmin() {
  const db = await admin();
  if (!db) redirect("/admin/login");
  return db;
}
type Table =
  | List
  | "project_photos"
  | "project_videos"
  | "album_photos"
  | "media"
  | "site_settings";
async function read(
  db: SupabaseClient,
  table: Table,
  home = false,
  fields = "*",
) {
  const rows: unknown[] = [];
  for (let offset = 0; ; offset += 500) {
    const order =
      table === "media"
        ? "created_at"
        : table === "site_settings"
          ? "id"
          : "position";
    let q = db
      .from(table)
      .select(fields)
      .order(order, { ascending: table !== "media" });
    if (table.startsWith("project_"))
      q = q
        .order("project_id")
        .order(table === "project_videos" ? "video_id" : "photo_id");
    else if (table === "album_photos")
      q = q.order("album_id").order("photo_id");
    else if (order !== "id") q = q.order("id");
    if (home && (table === "projects" || table === "videos"))
      q = q.eq("featured", true);
    const { data, error } = await q.range(
      offset,
      home && table === "photos" ? 5 : offset + 499,
    );
    if (error || !data) {
      console.error("Falha ao consultar", table, error?.code);
      throw Error("Conteúdo indisponível");
    }
    rows.push(...data);
    if (data.length < 500) break;
  }
  return rows;
}
const anonymous = cache(async (t: Table, home: boolean) =>
  read(publicDb(), t, home),
);
export const catalog = [
  ...lists,
  "album_photos",
  "project_photos",
  "project_videos",
] as const;
export async function site(
  tables: readonly Table[] = catalog,
  db?: SupabaseClient,
  home = false,
): Promise<Site> {
  if (!configured && !db) return defaults();
  const wanted = [
    ...new Set<Table>(["site_settings", "site_sections", ...tables]),
  ];
  // Os vínculos de rascunhos são exclusivos de sessões administrativas.
  const enrich = !!db && wanted.includes("media");
  const extra = enrich ? sourceTables.filter((k) => !wanted.includes(k)) : [];
  const entries = await Promise.all(
    [...wanted, ...extra].map(
      async (t) =>
        [
          t,
          await (db
            ? read(
                db,
                t,
                false,
                wanted.includes(t)
                  ? "*"
                  : "id,title,image,published" +
                      (t === "projects" ? ",archived" : ""),
              )
            : anonymous(
                t,
                home && ["projects", "photos", "videos"].includes(t),
              )),
        ] as const,
    ),
  );
  const result = Object.fromEntries(entries);
  if (!result.site_settings[0]) throw Error("Aplique a migração de conteúdo.");
  const blank = Object.fromEntries([...catalog, "media"].map((k) => [k, []]));
  const settings = result.site_settings[0] as Site["settings"];
  if (enrich) {
    const refs = result as unknown as Site;
    result.media = annotateMedia(refs.media, settings, refs);
    for (const key of extra) delete result[key];
  }
  return {
    ...blank,
    ...result,
    settings: { ...settings, appearance: safeTheme(settings.appearance) },
  } as Site;
}
