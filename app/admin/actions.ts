"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/db";
import { findModule } from "@/lib/modules";
import { appearanceSchema } from "@/lib/theme-schema";
import { validate } from "@/lib/validation";
const errorMessage = (code: string) =>
  code === "23505"
    ? "Esse endereço ou nome já está em uso."
    : code === "23503"
      ? "Há um vínculo com outro conteúdo. Confira as associações antes de continuar."
      : "Não foi possível salvar. Confira os campos e o acesso ao banco.";
function success() {
  revalidatePath("/", "layout");
  return { ok: true, message: "Alterações salvas." };
}
export async function save(name: string, raw: Record<string, unknown>) {
  const db = await requireAdmin();
  const mod = findModule(name);
  if (!mod) return { ok: false, message: "Área inválida." };
  let result;
  try {
    result = validate(mod, raw);
  } catch (e) {
    return {
      ok: false,
      message:
        e instanceof Error && !(e instanceof z.ZodError)
          ? e.message
          : "Confira os identificadores e vínculos.",
    };
  }
  const { out, rel } = result;
  const { id, ...values } = out;
  const { error } = ["projects", "photos", "albums"].includes(mod.table)
    ? await db.rpc("iq_save", { kind: mod.table, payload: out, ...rel })
    : id
      ? await db
          .from(mod.table)
          .update(values)
          .eq("id", id)
          .select("id")
          .single()
      : await db.from(mod.table).insert(values).select("id").single();
  if (error) return { ok: false, message: errorMessage(error.code) };
  return success();
}
export async function remove(name: string, id: string) {
  const db = await requireAdmin();
  const mod = findModule(name);
  if (!mod || mod.fixed || !z.uuid().safeParse(id).success)
    return { ok: false, message: "Registro inválido." };
  const { error } = await db
    .from(mod.table)
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) return { ok: false, message: errorMessage(error.code) };
  return success();
}
export async function saveAppearance(
  id: string,
  appearance: unknown,
  cover: string | null,
  mobile: string | null,
) {
  const db = await requireAdmin();
  const valid = appearanceSchema.safeParse(appearance);
  if (!valid.success)
    return {
      ok: false,
      message:
        valid.error.issues[0].code === "custom"
          ? valid.error.issues[0].message
          : "Confira as cores, textos e valores selecionados.",
    };
  if (
    !z.uuid().safeParse(id).success ||
    ![cover, mobile].every((x) => z.uuid().nullable().safeParse(x).success)
  )
    return { ok: false, message: "Imagem inválida." };
  const { error } = await db
    .from("site_settings")
    .update({ appearance: valid.data, cover, mobile_cover: mobile })
    .eq("id", id)
    .select("id")
    .single();
  if (error)
    return {
      ok: false,
      message:
        error.code === "23503"
          ? "Uma imagem foi removida. Selecione outra."
          : "Não foi possível salvar. Verifique a migração de personalização e as permissões.",
    };
  return success();
}
// Cada remoção depende primeiro das FKs do banco, inclusive em caso de edição concorrente.
export async function deleteFiles(input: string[]) {
  const db = await requireAdmin();
  const ids = z.array(z.uuid()).min(1).max(50).parse(input);
  const unique = [...new Set(ids)];
  const deleted: string[] = [],
    failed: { id: string; message: string }[] = [];
  async function removeOne(id: string) {
    const { data, error } = await db
      .from("media")
      .delete()
      .eq("id", id)
      .select()
      .single();
    if (error || !data) {
      failed.push({
        id,
        message:
          error?.code === "23503"
            ? "Imagem vinculada a um conteúdo. Desvincule e salve primeiro."
            : "Arquivo indisponível. Atualize a biblioteca.",
      });
      return;
    }
    const path = id + ".webp";
    try {
      const result = await db.storage.from("iq-media").remove([path]);
      if (
        !result.error &&
        result.data?.some(
          (file) => file.name === path || file.name === "iq-media/" + path,
        )
      ) {
        deleted.push(id);
        return;
      }
      if (!result.error && result.data?.length === 0) {
        const state = await db.storage.from("iq-media").exists(path);
        // O SDK retorna false com o erro original para objeto ausente.
        const code =
          state.error && "code" in state.error ? state.error.code : undefined;
        if (
          state.data === false &&
          (!state.error ||
            code === "NoSuchKey" ||
            (state.error.status === 404 && code === undefined))
        ) {
          deleted.push(id);
          return;
        }
      }
    } catch {
      /* Restaura o registro se não houver confirmação do Storage. */
    }
    const restore = await db.from("media").insert(data);
    failed.push({
      id,
      message: restore.error
        ? "Falha de armazenamento. Verifique o arquivo no Supabase."
        : "O Storage não confirmou a exclusão. O registro foi restaurado.",
    });
  }
  for (let index = 0; index < unique.length; index += 4) {
    await Promise.all(
      unique.slice(index, index + 4).map(async (id) => {
        try {
          await removeOne(id);
        } catch {
          failed.push({
            id,
            message:
              "Falha de conexão. Verifique a biblioteca antes de tentar novamente.",
          });
        }
      }),
    );
  }
  revalidatePath("/admin", "layout");
  return { deleted, failed };
}
