import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  Video,
  Building2,
  Mountain,
  Tickets,
  Clapperboard,
  Construction,
  Tractor,
  Scan,
  Focus,
  Aperture,
  Layers,
  CalendarCheck,
  ShieldCheck,
  Star,
} from "lucide-react";
import {
  type Site,
  type Item,
  section,
  wa,
  ig,
  mediaUrl,
  photo,
  associated,
  instagramReel,
} from "@/lib/model";
import { Contact } from "./contact";
import { Collection, Share } from "./collection";
import { Whats, Instagram } from "./icons";
const marks = [
  Video,
  Camera,
  Building2,
  Mountain,
  Tickets,
  Clapperboard,
  Construction,
  Tractor,
];
const differences = [Scan, Focus, Aperture, Layers, CalendarCheck, ShieldCheck];
export const labels: Record<string, string> = {
  inicio: "Início",
  sobre: "Sobre",
  servicos: "Serviços",
  portfolio: "Portfólio",
  galeria: "Galeria",
  equipamentos: "Equipamentos",
  diferenciais: "Diferenciais",
  contato: "Contato",
  instagram: "Instagram",
  depoimentos: "Depoimentos",
  privacidade: "Política de Privacidade",
};
function Head({
  row,
  k,
  body = true,
}: {
  row: Item;
  k: string;
  body?: boolean;
}) {
  return (
    <div className="sectionhead">
      <div className="kicker">{row.nav_label || labels[k]}</div>
      <h2>{row.title}</h2>
      {body && row.description && <p>{row.description}</p>}
    </div>
  );
}
export function Section({
  site: d,
  k,
  home = false,
}: {
  site: Site;
  k: string;
  home?: boolean;
}) {
  const row = section(d, k),
    s = d.settings;
  if (!row) return null;
  const head = <Head row={row} k={k} />;
  let content;
  switch (k) {
    case "sobre":
      content = (
        <div className="split about">
          <div className="portrait">
            <img
              src={
                s.portrait
                  ? mediaUrl(s.portrait)
                  : s.square
                    ? mediaUrl(s.square)
                    : "/marca/quadrada.webp"
              }
              alt={s.portrait ? "Retrato de Iury Quintino" : s.brand}
              loading="lazy"
            />
          </div>
          <div>
            {head}
            <a className="text-link" href={ig(s)}>
              <Instagram /> @{s.instagram} <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      );
      break;
    case "servicos":
      if (!d.services.length && home) return null;
      content = (
        <>
          {head}
          <div className="cards services">
            {d.services.map((x) => {
              const Icon = marks[(x.illustration || 1) - 1] || Camera;
              return (
                <article key={x.id}>
                  {(x.image || x.illustration) && (
                    <img src={photo(x)} alt="" loading="lazy" />
                  )}
                  <div>
                    <Icon size={25} />
                    <h3>{x.title}</h3>
                    <p>{x.description}</p>
                    <a
                      className="text-link"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={wa(
                        s,
                        "Olá, Iury! Conheci seu trabalho pelo site e gostaria de solicitar um orçamento para " +
                          x.title +
                          ".",
                      )}
                    >
                      {s.appearance?.headerQuote || "Solicitar orçamento"}{" "}
                      <ArrowUpRight size={16} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          {!d.services.length && (
            <a className="text-link" href={wa(s)}>
              Consultar serviços pelo WhatsApp <Whats />
            </a>
          )}
        </>
      );
      break;
    case "portfolio": {
      const projects = d.projects.filter((x) => !home || x.featured),
        videos = d.videos.filter((x) => !home || x.featured);
      if (home && !projects.length && !videos.length) return null;
      content = (
        <>
          {head}
          <Collection
            s={s}
            cover={row.image}
            filter={!home}
            projects={projects}
            videos={videos}
            categories={d.categories}
          />
          <div className="flex flex-wrap gap-4 mt-10">
            {home && (
              <Link className="btn glass" href="/portfolio">
                Todos os projetos <ArrowUpRight size={17} />
              </Link>
            )}
            {section(d, "galeria") && (
              <Link className="btn glass" href="/galeria">
                Galeria de fotografias <ArrowUpRight size={17} />
              </Link>
            )}
          </div>
        </>
      );
      break;
    }
    case "galeria":
      if (home && !d.photos.length) return null;
      content = (
        <>
          {head}
          <Collection
            s={s}
            cover={row.image}
            filter={!home}
            gallery
            photos={home ? d.photos.slice(0, 6) : d.photos}
            categories={d.categories}
            albums={d.albums}
            match={d.album_photos}
          />
          {home && (
            <Link className="text-link" href="/galeria">
              Abrir galeria <ArrowUpRight />
            </Link>
          )}
        </>
      );
      break;
    case "equipamentos":
      if (!d.equipment.length) return null;
      content = (
        <>
          {head}
          {d.equipment.map((x) => (
            <div className="split gear" key={x.id}>
              <div>
                <h3>{x.title}</h3>
                <p>{x.description}</p>
                <ul>
                  {x.features
                    ?.split("\n")
                    .filter(Boolean)
                    .map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                </ul>
              </div>
              {(x.image || x.illustration) && (
                <figure>
                  <img
                    className="gear-image"
                    loading="lazy"
                    src={photo(x)}
                    alt={x.image ? x.title : "Ilustração de drone em voo"}
                  />
                  {!x.image && <figcaption>Imagem ilustrativa</figcaption>}
                </figure>
              )}
            </div>
          ))}
        </>
      );
      break;
    case "diferenciais":
      content = (
        <>
          <Head row={row} k={k} body={false} />
          <div className="diffs">
            {row.description
              ?.split("\n")
              .filter(Boolean)
              .map((x, i) => {
                const Icon = differences[i % differences.length];
                return (
                  <div key={i}>
                    <Icon size={24} />
                    {x}
                  </div>
                );
              })}
          </div>
        </>
      );
      break;
    case "depoimentos":
      if (!d.testimonials.length) return null;
      content = (
        <>
          {head}
          <div className="cards quotes">
            {d.testimonials.map((x) => (
              <figure key={x.id}>
                <blockquote>“{x.description}”</blockquote>
                <figcaption>
                  {x.image && (
                    <img alt="" src={photo(x, false, 240)} loading="lazy" />
                  )}
                  <strong>{x.title}</strong> {x.company}
                  <div className="flex">
                    {Array.from({ length: x.rating || 0 }, (_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      );
      break;
    case "instagram":
      content = (
        <>
          <div className="social-head">
            {head}
            <a
              href={ig(s)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn glass"
            >
              <Instagram /> @{s.instagram} <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="posts">
            {d.social_posts.map((x) => (
              <a
                target="_blank"
                rel="noopener noreferrer"
                key={x.id}
                href={x.link}
                data-reel={instagramReel(x.link) || undefined}
              >
                <img src={photo(x)} loading="lazy" alt={x.title} />
              </a>
            ))}
          </div>
        </>
      );
      break;
    case "contato":
      content = (
        <Contact
          label={row.nav_label}
          s={s}
          title={row.title}
          body={row.description}
          services={d.services.map((x) => x.title)}
        />
      );
      break;
    default:
      return null;
  }
  return (
    <section className={"band " + k} id={k}>
      {row.image && (
        <div className="backdrop-photo">
          <img src={mediaUrl(row.image, 1920)} loading="lazy" alt="" />
        </div>
      )}
      <div className="wrap">{content}</div>
    </section>
  );
}
export function Project({
  d,
  p,
  preview = false,
}: {
  d: Site;
  p: Item;
  preview?: boolean;
}) {
  const { photos, videos } = associated(d, p);
  const related = d.projects
    .filter(
      (x) => x.id !== p.id && p.category_id && x.category_id === p.category_id,
    )
    .slice(0, 3);
  const cat = d.categories.find((x) => x.id === p.category_id)?.title;
  return (
    <article className="detail wrap">
      <div className="kicker">
        {[cat || "Projeto", p.location].filter(Boolean).join(" · ")}
      </div>
      <h1>{p.title}</h1>
      <p>{p.description}</p>
      {p.image && (
        <img
          className="detail-cover"
          alt={p.title}
          src={mediaUrl(p.image, 1920, preview)}
        />
      )}
      {p.details && <p>{p.details}</p>}
      {videos.length > 0 && (
        <Collection videos={videos.slice(0, 1)} preview={preview} />
      )}
      {videos.length > 1 && (
        <>
          <h2>Outros vídeos</h2>
          <Collection videos={videos.slice(1)} preview={preview} />
        </>
      )}
      {photos.length > 0 && <Collection photos={photos} preview={preview} />}
      {!preview && (
        <>
          <div className="flex flex-wrap gap-4 my-10">
            <a
              href={wa(
                d.settings,
                "Olá, Iury! Gostaria de solicitar um orçamento para um projeto semelhante a “" +
                  p.title +
                  "”.",
              )}
              className="btn primary"
            >
              <Whats /> Solicitar orçamento semelhante
            </a>
            <Share />
          </div>
          {related.length > 0 && (
            <>
              <h2>Projetos relacionados</h2>
              <Collection projects={related} categories={d.categories} />
            </>
          )}
        </>
      )}
    </article>
  );
}
