import sharp from "sharp";
import { admin } from "@/lib/db";
import { baseUrl } from "@/lib/model";
const fail = (message: string, status = 400) =>
  Response.json({ message }, { status });
export async function POST(req: Request) {
  if (req.headers.get("origin") !== baseUrl())
    return fail("Origem não autorizada. Confira NEXT_PUBLIC_SITE_URL.", 403);
  const db = await admin();
  if (!db) return fail("Entre no painel novamente.", 401);
  const length = Number(req.headers.get("content-length"));
  if (!length || length > 4250000) return fail("Arquivo acima do limite.", 413);
  try {
    const upload = (await req.formData()).get("file");
    if (
      !(upload instanceof File) ||
      !["image/jpeg", "image/webp", "image/png", "image/avif"].includes(
        upload.type,
      ) ||
      upload.size > 4194304
    )
      return fail("Selecione uma imagem válida de até 4 MB.");
    const pic = sharp(await upload.arrayBuffer(), {
      limitInputPixels: 32000000,
      failOn: "error",
    });
    const meta = await pic.metadata();
    if (
      !["jpeg", "webp", "png", "heif", "avif"].includes(meta.format || "") ||
      (meta.pages || 1) > 1
    )
      return fail("Formato não aceito.");
    const { data, info } = await pic
      .rotate()
      .resize({
        width: 3000,
        height: 3000,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 90 })
      .toBuffer({ resolveWithObject: true });
    if (data.length > 4194304)
      return fail("Imagem muito grande. Reduza a resolução.");
    const id = crypto.randomUUID(),
      path = id + ".webp";
    const bucket = db.storage.from("iq-media");
    const stored = await bucket.upload(path, data, {
      contentType: "image/webp",
      upsert: false,
      cacheControl: "60",
    });
    if (stored.error)
      return fail(
        "Falha no armazenamento. Confira o bucket e as permissões.",
        502,
      );
    const item = {
      id,
      title: upload.name.replace(/[<>\r\n]/g, "").slice(0, 120),
      width: info.width,
      height: info.height,
    };
    const { error } = await db.from("media").insert(item);
    if (error) {
      await bucket.remove([path]);
      return fail("Falha ao registrar a imagem.", 502);
    }
    return Response.json(item);
  } catch {
    return fail("Não foi possível processar essa imagem.");
  }
}
