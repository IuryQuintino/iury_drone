import type { Theme } from "./theme";
import initial from "./initial.json";
export type Item = {
  id: string;
  title: string;
  position: number;
  published: boolean;
  updated_at?: string;
  created_at?: string;
  uses?: string[];
  description?: string;
  image?: string;
  category_id?: string;
  illustration?: number;
  code?: string;
  nav_label?: string;
  nav_hidden?: boolean;
  featured?: boolean;
  archived?: boolean;
  slug?: string;
  details?: string;
  location?: string;
  date?: string;
  youtube?: string;
  youtube_id?: string;
  caption?: string;
  company?: string;
  rating?: number;
  link?: string;
  features?: string;
  width?: number;
  height?: number;
};
export type Settings = typeof initial.settings & {
  id?: string;
  email?: string;
  region?: string;
  footer?: string;
  logo?: string;
  square?: string;
  portrait?: string;
  cover?: string;
  share?: string;
  hero_youtube?: string;
  hero_id?: string;
  appearance?: Theme;
  mobile_cover?: string;
};
export const lists = [
  "categories",
  "services",
  "equipment",
  "site_sections",
  "projects",
  "videos",
  "photos",
  "albums",
  "social_posts",
  "testimonials",
] as const;
export type List = (typeof lists)[number];
export type LinkRow = {
  project_id?: string;
  album_id?: string;
  video_id?: string;
  photo_id?: string;
  position: number;
};
export type Site = Record<List, Item[]> & {
  settings: Settings;
  project_photos: LinkRow[];
  project_videos: LinkRow[];
  album_photos: LinkRow[];
  media: Item[];
};
export function defaults(): Site {
  const rows = Object.fromEntries(
    lists.map((k) => [
      k,
      ((initial as Partial<Record<List, Omit<Item, "id">[]>>)[k] || [])
        .filter((r) => r.published)
        .map((r, i) => ({ ...r, id: k + i })),
    ]),
  ) as Record<List, Item[]>;
  return {
    ...rows,
    settings: initial.settings,
    project_photos: [],
    project_videos: [],
    album_photos: [],
    media: [],
  };
}
export const section = (s: Site, code: string) =>
  s.site_sections.find((x) => x.code === code);
export const mediaUrl = (id: string, w = 1280, admin = false) =>
  (admin ? "/admin/arquivo/" : "/media/") + id + "?w=" + w;
export const photo = (item: Item, admin = false, w = 800) =>
  item.image
    ? mediaUrl(item.image, w, admin)
    : item.illustration
      ? "/ilustracoes/" + item.illustration + ".webp"
      : item.youtube_id
        ? "https://i.ytimg.com/vi/" + item.youtube_id + "/hqdefault.jpg"
        : "/marca/quadrada.webp";
export const ig = (s: Settings) =>
  "https://www.instagram.com/" + s.instagram + "/";
export const wa = (
  s: Settings,
  msg = s.appearance?.greeting ||
    "Olá, Iury! Conheci seu trabalho pelo site e gostaria de solicitar um orçamento.",
) => "https://wa.me/" + s.whatsapp + "?text=" + encodeURIComponent(msg);
export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function youtube(value: string) {
  try {
    if (/[\s<>"'\\]/.test(value)) return null;
    const u = new URL(value);
    if (
      !["https:", "http:"].includes(u.protocol) ||
      u.username ||
      u.password ||
      u.port
    )
      return null;
    const host = u.hostname.replace(/^www\./, "");
    let id: string | undefined | null;
    if (host === "youtu.be") id = u.pathname.match(/^\/([\w-]{11})\/?$/)?.[1];
    if (["youtube.com", "m.youtube.com", "music.youtube.com"].includes(host))
      id =
        u.pathname === "/watch"
          ? u.searchParams.get("v")
          : u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})\/?$/)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
export const videoLabels = {
  portrait: "Vertical · 9:16",
  landscape: "Horizontal · 16:9",
  square: "Quadrado · 1:1",
} as const;
export type VideoFormat = keyof typeof videoLabels;
export type VideoChoice = "auto" | VideoFormat;
export function isVideoChoice(value: unknown): value is VideoChoice {
  return (
    value === "auto" ||
    (typeof value === "string" && Object.hasOwn(videoLabels, value))
  );
}
// Um marcador local no fragmento preserva a escolha manual no campo já existente.
// O endereço do player é sempre montado exclusivamente a partir do ID validado.
export function videoMeta(value?: string | null, override?: VideoChoice) {
  const raw = value?.trim() || "";
  const id = youtube(raw);
  if (!id) return null;
  const url = new URL(raw);
  const shorts = url.pathname.startsWith("/shorts/");
  const saved = new URLSearchParams(url.hash.slice(1)).get("iq-format");
  const choice = override ?? (isVideoChoice(saved) ? saved : "auto");
  const format: VideoFormat =
    choice === "auto" ? (shorts ? "portrait" : "landscape") : choice;
  const canonical =
    "https://www.youtube.com/" + (shorts ? "shorts/" : "watch?v=") + id;
  const stored = canonical + (choice === "auto" ? "" : "#iq-format=" + choice);
  return { id, format, choice, shorts, canonical, stored };
}
export function videoFormat(value?: string | null): VideoFormat {
  return videoMeta(value)?.format ?? "landscape";
}
export function instagramReel(link?: string) {
  return /^https:\/\/(?:www\.)?instagram\.com\/reels?\/[\w-]+\/?(?:[?#].*)?$/.test(
    link || "",
  );
}
export const baseUrl = () =>
  new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
        : "http://localhost:3000"),
  ).origin;
export const dateBR = (s: string) => s.split("-").reverse().join("/");
export function associated(site: Site, project: Item) {
  const photos = site.project_photos
    .filter((l) => l.project_id === project.id)
    .flatMap((l) => site.photos.filter((p) => p.id === l.photo_id));
  const videos = site.project_videos
    .filter((l) => l.project_id === project.id)
    .flatMap((l) => site.videos.filter((v) => v.id === l.video_id));
  return { photos, videos };
}
