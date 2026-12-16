import { z } from "zod";
import { isVideoChoice, videoMeta } from "./model";
import type { Module } from "./modules";
export function validate(mod: Module, raw: Record<string, unknown>) {
  const out: Record<string, string | number | boolean | null> = {};
  const rel: Record<string, string[]> = {
    photos_list: [],
    videos_list: [],
    albums_list: [],
  };
  if (raw.id) out.id = z.uuid().parse(raw.id);
  if (mod.fixed && !out.id) throw Error("Escolha um registro existente.");
  for (const { name: k, label, kind, required } of mod.fields) {
    const v = raw[k];
    if (kind === "check") {
      out[k] = v === true;
      continue;
    }
    if (kind === "relation") {
      rel[k] = Array.from(
        new Set(
          z
            .array(z.uuid())
            .max(2000)
            .parse(v || []),
        ),
      );
      continue;
    }
    let text = String(v ?? "").trim();
    if (!text) {
      if (required) throw Error("Preencha o campo “" + label + "”.");
      if (kind === "youtube")
        out[k === "hero_youtube" ? "hero_id" : "youtube_id"] = null;
      out[k] = null;
      continue;
    }
    const invalid = () => {
      throw Error("Confira o campo “" + label + "”.");
    };
    if (
      text.length > (kind === "long" ? 10000 : 500) ||
      /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)
    )
      invalid();
    if (k === "nav_label" && text.length > 18) invalid();
    if (kind === "number") {
      const n = Number(text);
      if (
        !Number.isInteger(n) ||
        n < 0 ||
        n > 999999 ||
        (k === "rating" && !(n >= 1 && n <= 5))
      )
        invalid();
      out[k] = n;
      continue;
    }
    if (
      (kind === "image" || kind === "category") &&
      !z.uuid().safeParse(text).success
    )
      invalid();
    if (kind === "date" && !z.iso.date().safeParse(text).success) invalid();
    if (kind === "email" && !z.email().safeParse(text).success) invalid();
    if (
      kind === "slug" &&
      (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(text) || text.length > 130)
    )
      invalid();
    if (kind === "youtube") {
      const choice = raw[k + "_format"];
      if (choice !== undefined && !isVideoChoice(choice)) invalid();
      const info = videoMeta(text, isVideoChoice(choice) ? choice : undefined);
      if (!info) throw Error("Use um link válido do YouTube ou Shorts.");
      out[k === "hero_youtube" ? "hero_id" : "youtube_id"] = info.id;
      text = info.stored;
    }
    if (kind === "link") {
      text = text.split(/[?#]/)[0].replace("/reels/", "/reel/");
      if (
        !/^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[\w-]+\/?$/.test(text)
      )
        invalid();
    }
    if (k === "instagram") {
      text = text.replace(/^@/, "");
      if (!/^[a-zA-Z0-9._]{1,30}$/.test(text)) invalid();
    }
    if (k === "whatsapp") {
      text = text.replace(/[ +()-]/g, "");
      if (!/^[1-9]\d{9,14}$/.test(text)) invalid();
    }
    out[k] = text;
  }
  if (out.archived) out.published = false;
  return { out, rel };
}
