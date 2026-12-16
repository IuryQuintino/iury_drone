import type { List } from "./model";
type Kind =
  | "text"
  | "long"
  | "check"
  | "date"
  | "number"
  | "category"
  | "image"
  | "youtube"
  | "slug"
  | "email"
  | "link"
  | "relation";
export type Field = {
  name: string;
  label: string;
  kind: Kind;
  required: boolean;
};
const f = (
  name: string,
  label: string,
  kind: Kind = "text",
  required = false,
): Field => ({ name, label, kind, required });
const title = f("title", "Título", "text", true),
  desc = f("description", "Descrição", "long", true),
  loc = f("location", "Localização"),
  category = f("category_id", "Categoria", "category"),
  image = f("image", "Imagem", "image"),
  featured = f("featured", "Destacar na página inicial", "check"),
  photos = f("photos_list", "Fotografias", "relation"),
  videos = f("videos_list", "Vídeos · o primeiro será o principal", "relation"),
  albums = f("albums_list", "Álbuns", "relation");
const common = [
  f("position", "Ordem de exibição", "number", true),
  f("published", "Publicado", "check"),
];
export type Module = {
  label: string;
  table: List | "site_settings";
  fields: Field[];
  fixed?: boolean;
};
export const modules: Record<string, Module> = {
  projetos: {
    label: "Projetos",
    table: "projects",
    fields: [
      title,
      f("slug", "Endereço do projeto", "slug", true),
      desc,
      category,
      loc,
      f("details", "Informações sobre o trabalho", "long"),
      f("image", "Imagem de capa", "image"),
      videos,
      photos,
      featured,
      f("archived", "Arquivar e retirar do site", "check"),
      ...common,
    ],
  },
  videos: {
    label: "Vídeos",
    table: "videos",
    fields: [
      title,
      f("youtube", "Link do YouTube", "youtube", true),
      f("description", "Descrição", "long"),
      category,
      loc,
      f("date", "Data", "date"),
      f("image", "Miniatura personalizada (opcional)", "image"),
      featured,
      ...common,
    ],
  },
  fotografias: {
    label: "Fotografias",
    table: "photos",
    fields: [
      f("title", "Texto alternativo", "text", true),
      f("image", "Fotografia", "image", true),
      f("caption", "Legenda", "long"),
      loc,
      category,
      albums,
      ...common,
    ],
  },
  albuns: {
    label: "Álbuns",
    table: "albums",
    fields: [title, f("description", "Descrição", "long"), photos, ...common],
  },
  categorias: {
    label: "Categorias",
    table: "categories",
    fields: [title, ...common],
  },
  servicos: {
    label: "Serviços",
    table: "services",
    fields: [title, desc, image, ...common],
  },
  equipamentos: {
    label: "Equipamentos",
    table: "equipment",
    fields: [
      f("title", "Nome", "text", true),
      desc,
      f("features", "Características (uma por linha)", "long"),
      image,
      ...common,
    ],
  },
  depoimentos: {
    label: "Depoimentos",
    table: "testimonials",
    fields: [
      f("title", "Nome do cliente", "text", true),
      f("company", "Empresa"),
      f("description", "Depoimento", "long", true),
      f("rating", "Avaliação de 1 a 5", "number"),
      image,
      ...common,
    ],
  },
  "redes-sociais": {
    label: "Redes sociais",
    table: "social_posts",
    fields: [
      f("title", "Texto alternativo", "text", true),
      f("link", "Link da publicação no Instagram", "link", true),
      f("image", "Publicação", "image", true),
      ...common,
    ],
  },
  configuracoes: {
    label: "Configurações",
    table: "site_settings",
    fixed: true,
    fields: [
      f("brand", "Nome da marca", "text", true),
      f("slogan", "Slogan", "text", true),
      f("whatsapp", "WhatsApp com código do país e DDD", "text", true),
      f("instagram", "Usuário do Instagram", "text", true),
      f("email", "E-mail de contato", "email"),
      f("region", "Cidades e regiões atendidas, separadas por vírgula"),
      f("hero_youtube", "Vídeo da abertura (YouTube)", "youtube"),
      f("cover", "Capa de abertura", "image"),
      f("portrait", "Foto do profissional", "image"),
      f("logo", "Logo horizontal transparente sem margens", "image"),
      f("square", "Logo quadrada e ícone", "image"),
      f("share", "Imagem de compartilhamento", "image"),
      f("seo_title", "Título para buscas", "text", true),
      f("seo_description", "Descrição para buscas", "long", true),
      f("footer", "Texto extra do rodapé", "long"),
    ],
  },
  secoes: {
    label: "Seções e textos",
    table: "site_sections",
    fixed: true,
    fields: [
      title,
      f("description", "Texto da seção", "long"),
      f("nav_label", "Nome curto da seção (até 18 caracteres)"),
      f("nav_hidden", "Ocultar dos menus, mantendo a seção no site", "check"),
      f("image", "Imagem de fundo da seção", "image"),
      ...common,
    ],
  },
};
export const findModule = (name: string) =>
  Object.hasOwn(modules, name) ? modules[name] : undefined;
