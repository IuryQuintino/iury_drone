import type { Item, Settings } from "./model";

export const sources = {
  site_sections: "Seções",
  services: "Serviços",
  equipment: "Equipamentos",
  testimonials: "Depoimentos",
  social_posts: "Redes sociais",
  projects: "Projetos",
  videos: "Vídeos",
  photos: "Fotografias",
} as const;
export const sourceTables = Object.keys(sources) as (keyof typeof sources)[];
const settingsFields = {
  cover: "Capa principal",
  mobile_cover: "Capa do celular",
  portrait: "Retrato",
  logo: "Logo horizontal",
  square: "Logo quadrada",
  share: "Compartilhamento",
} as const;
type Reference = Pick<Item, "title" | "image" | "published" | "archived">;
export function annotateMedia(
  media: Item[],
  settings: Settings,
  content: Partial<Record<keyof typeof sources, Reference[]>>,
) {
  const links = new Map<string, string[]>();
  function add(id: string | undefined, where: string) {
    if (id) links.set(id, [...(links.get(id) ?? []), where]);
  }
  for (const key of Object.keys(
    settingsFields,
  ) as (keyof typeof settingsFields)[])
    add(settings[key], settingsFields[key]);
  for (const table of sourceTables) {
    for (const row of content[table] ?? [])
      add(
        row.image,
        sources[table] +
          " · " +
          row.title +
          (row.archived ? " (arquivado)" : row.published ? "" : " (rascunho)"),
      );
  }
  return media.map((item) => ({ ...item, uses: links.get(item.id) ?? [] }));
}
export type Status = "all" | "free" | "used";
export type MediaOrder = "recent" | "oldest" | "name";
export function filterImages(
  items: Item[],
  query: string,
  status: Status,
  order: MediaOrder,
) {
  const plain = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const needle = plain(query.trim());
  const filtered = items.filter(
    (item) =>
      (status === "all" ||
        (status === "free" ? item.uses?.length === 0 : !!item.uses?.length)) &&
      plain([item.title, ...(item.uses || [])].join(" ")).includes(needle),
  );
  if (order === "name")
    filtered.sort((a, b) =>
      a.title.localeCompare(b.title, "pt-BR", { numeric: true }),
    );
  if (order === "oldest") filtered.reverse();
  return filtered;
}
export function unusedOnly(items: Item[], selected: string[]) {
  const keys = new Set(selected);
  return items.filter((f) => f.uses?.length === 0 && keys.has(f.id));
}
