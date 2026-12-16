import "server-only";
import sharp from "sharp";
import { admin, configured, publicDb } from "./db";
import { z } from "zod";
export async function deliver(
  request: Request,
  id: string,
  privateView = false,
) {
  const fail = () =>
    new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  if (!configured || !z.uuid().safeParse(id).success) return fail();
  const db = privateView ? await admin() : publicDb();
  if (!db) return fail();
  const w = Number(new URL(request.url).searchParams.get("w"));
  const width = [240, 480, 800, 1280, 1920, 2560].includes(w) ? w : 1280;
  const { data, error } = await db.storage
    .from("iq-media")
    .download(id + ".webp");
  if (error || !data) return fail();
  try {
    const buf = await sharp(await data.arrayBuffer(), {
      limitInputPixels: 32000000,
    })
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 88 })
      .toBuffer();
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": privateView
          ? "private,no-store"
          : "private,max-age=60,must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return fail();
  }
}
