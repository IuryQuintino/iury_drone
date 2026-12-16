"use client";
import { loadPlayer, type YouTubePlayer } from "./youtube-api";
import {
  embedSrc,
  errorMessage,
  isNumericHost,
  mobileName,
} from "@/lib/playback";
import { Cover } from "./cover";
import {
  type Settings,
  videoFormat,
  videoMeta,
  type VideoFormat,
} from "@/lib/model";
import { theme } from "@/lib/theme";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Play,
  X,
  Share2,
  Expand,
  Minimize,
} from "lucide-react";
import { type Item, type LinkRow, photo, dateBR, mediaUrl } from "@/lib/model";
export function Share() {
  const [label, set] = useState("Compartilhar");
  return (
    <button
      className="btn glass"
      onClick={async () => {
        try {
          if (navigator.share)
            await navigator.share({
              url: location.href,
              title: document.title,
            });
          else {
            await navigator.clipboard.writeText(location.href);
            set("Link copiado");
          }
        } catch {
          set("Compartilhar");
        }
      }}
    >
      <Share2 size={16} />
      {label}
    </button>
  );
}
function videoHref(item: Item) {
  return (
    videoMeta(item.youtube)?.canonical ||
    "https://www.youtube.com/watch?v=" +
      encodeURIComponent(item.youtube_id ?? "")
  );
}
export function Player({
  id,
  format = "landscape",
  auto = true,
}: {
  id: string;
  format?: VideoFormat;
  auto?: boolean;
}) {
  if (!/^[\w-]{11}$/.test(id)) return null;
  return <Playback key={id} id={id} format={format} auto={auto} />;
}

function Playback({
  id,
  format,
  auto,
}: {
  id: string;
  format: VideoFormat;
  auto: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [code, report] = useState<number | null>(null);
  const [attempt, retry] = useState(0);
  const [local, localInfo] = useState<{ link?: string } | null>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let frame: HTMLIFrameElement | undefined;
    let controller: YouTubePlayer | undefined;
    let alive = true;
    function measure() {
      if (!element || !alive) return;
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      if (frame) {
        frame.width = String(width);
        frame.height = String(height);
        return;
      }
      if (
        process.env.NODE_ENV === "development" &&
        isNumericHost(location.hostname)
      ) {
        const hostName = mobileName(process.env.NEXT_PUBLIC_IQ_PREVIEW);
        const target = new URL(location.pathname, location.origin);
        if (hostName) target.hostname = hostName;
        localInfo({ link: hostName ? target.href : undefined });
      }
      // Monte o iframe só com o diálogo visível. A API pode removê-lo ao encerrar.
      const node = document.createElement("iframe");
      frame = node;
      node.title = "Reprodutor de vídeo do YouTube";
      node.width = String(width);
      node.height = String(height);
      node.allow = "autoplay; encrypted-media; picture-in-picture";
      node.allowFullscreen = true;
      node.referrerPolicy = "strict-origin-when-cross-origin";
      node.src = embedSrc(id, location.origin, auto && attempt === 0);
      element.append(node);
      // O iframe permanece utilizável mesmo se o script da API estiver bloqueado.
      loadPlayer()
        .then((api) => {
          if (!alive || !node.isConnected) return;
          controller = new api.Player(node, {
            events: {
              onStateChange: ({ data }) => {
                if (alive && data === 1) report(null);
              },
              onError: ({ data }) => {
                if (alive && Number.isInteger(data)) report(data);
              },
            },
          });
        })
        .catch(() => {});
    }
    const raf = requestAnimationFrame(measure);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);
    observer?.observe(element);
    if (!observer) window.addEventListener("resize", measure);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("resize", measure);
      controller?.destroy();
      frame?.remove();
    };
  }, [id, auto, attempt]);
  const fixed = code === 2 || code === 100 || code === 101 || code === 150;
  return (
    <div className="player-wrap">
      {local && (
        <div className="player-notice" role="status">
          <strong>Prévia pelo Wi-Fi</strong>O YouTube pode recusar vídeos em
          endereços com IP numérico.{" "}
          {local.link ? (
            <a href={local.link}>Abrir esta página pelo nome .local ↗</a>
          ) : (
            <span>
              Use o QR Code de <code>npm run celular</code>.
            </span>
          )}
        </div>
      )}
      <div className="player" data-format={format} ref={host} />
      {code !== null && (
        <div role="status" className="player-notice">
          <strong>YouTube · erro {code}</strong>
          {errorMessage(code)}
          <div className="player-links">
            {!fixed && (
              <button
                type="button"
                onClick={() => {
                  report(null);
                  retry((n) => n + 1);
                }}
              >
                Tentar novamente
              </button>
            )}
            <a
              href={"https://www.youtube.com/watch?v=" + id}
              target="_blank"
              rel="noopener noreferrer"
            >
              Assistir no YouTube ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export function Lightbox({
  items,
  index,
  video,
  preview,
  close,
}: {
  items: Item[];
  index: number;
  video: boolean;
  preview: boolean;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [n, set] = useState(index);
  const [expanded, expand] = useState(false);
  function scrollToStart() {
    // No celular a descrição rola abaixo dos controles. No desktop rola o diálogo.
    ref.current?.scrollTo({ top: 0, behavior: "instant" });
    body.current?.scrollTo({ top: 0, behavior: "instant" });
  }
  const move = (step: number) => {
    expand(false);
    scrollToStart();
    set((x) => (x + step + items.length) % items.length);
  };
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      d.close();
    };
  }, []);
  const item = items[n];
  const format = video ? videoFormat(item.youtube) : undefined;
  return (
    <dialog
      ref={ref}
      className="lightbox"
      data-format={format}
      data-expanded={expanded || undefined}
      aria-label={item.title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      {format === "portrait" && (
        <button
          type="button"
          className="round player-fit"
          aria-pressed={expanded}
          onClick={() => {
            scrollToStart();
            expand(!expanded);
          }}
        >
          {expanded ? <Minimize size={16} /> : <Expand size={16} />}
          {expanded ? "Reduzir" : "Ajustar à tela"}
        </button>
      )}
      <button
        type="button"
        className="round close"
        aria-label="Fechar"
        onClick={close}
      >
        {video && <span>Fechar</span>}
        <X aria-hidden="true" />
      </button>
      <div className="light-body" ref={body}>
        {video ? (
          <Player key={item.youtube_id} id={item.youtube_id!} format={format} />
        ) : (
          <img alt={item.title} src={mediaUrl(item.image!, 2560, preview)} />
        )}
        <div className="light-text">
          <div>
            <h3>{video ? item.title : item.caption || item.title}</h3>
            <small>
              {[item.location, item.date && dateBR(item.date)]
                .filter(Boolean)
                .join(" · ")}
            </small>
            {video && (
              <>
                <p>{item.description}</p>
                <a
                  className="text-link"
                  href={videoHref(item)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ver no YouTube <ArrowUpRight size={16} />
                </a>
              </>
            )}
          </div>
          {items.length > 1 && (
            <div className="flex items-center gap-3">
              <button
                className="round"
                aria-label="Anterior"
                onClick={() => move(-1)}
              >
                <ArrowLeft size={18} />
              </button>
              <small>
                {n + 1} / {items.length}
              </small>
              <button
                className="round"
                aria-label="Próximo"
                onClick={() => move(1)}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
type Props = {
  s?: Settings;
  cover?: string;
  projects?: Item[];
  videos?: Item[];
  photos?: Item[];
  categories?: Item[];
  albums?: Item[];
  match?: LinkRow[];
  preview?: boolean;
  filter?: boolean;
  gallery?: boolean;
};
export function Collection({
  s,
  cover,
  projects = [],
  videos = [],
  photos = [],
  categories = [],
  albums = [],
  match = [],
  preview = false,
  filter = false,
  gallery = false,
}: Props) {
  const [cat, select] = useState(""),
    [album, pick] = useState(""),
    [light, open] = useState<{ video: boolean; n: number } | null>(null);
  const ok = (r: Item) => !cat || r.category_id === cat;
  const ps = projects.filter(ok),
    vs = videos.filter(ok),
    fs = photos.filter(
      (x) =>
        ok(x) &&
        (!album ||
          match.some((l) => l.album_id === album && l.photo_id === x.id)),
    );
  if (album)
    fs.sort(
      (x, y) =>
        match.findIndex((l) => l.album_id === album && l.photo_id === x.id) -
        match.findIndex((l) => l.album_id === album && l.photo_id === y.id),
    );
  const category = (x: Item) =>
    categories.find((c) => c.id === x.category_id)?.title;
  const empty = !(projects.length + videos.length + photos.length);
  if (empty)
    return (
      <div className="empty">
        {cover ? (
          <div className="scene-photo">
            <img className="hero-bg" src={mediaUrl(cover)} alt="" />
          </div>
        ) : (
          s && <Cover s={s} />
        )}
        <span>
          {s
            ? gallery
              ? theme(s).emptyGallery
              : theme(s).emptyPortfolio
            : "Em breve."}
        </span>
        <Link className="text-link" href="/contato">
          {s ? theme(s).conversation : "Conversar sobre um projeto"}{" "}
          <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  return (
    <div>
      {filter && (
        <div className="filters">
          {[{ id: "", title: "Todos" }, ...categories].map((c) => (
            <button
              key={c.id}
              aria-pressed={cat === c.id}
              onClick={() => select(c.id)}
            >
              {c.title}
            </button>
          ))}
          {albums.length > 0 && (
            <select
              aria-label="Filtrar por álbum"
              value={album}
              onChange={(e) => pick(e.target.value)}
            >
              <option value="">Todos os álbuns</option>
              {albums.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          )}
        </div>
      )}
      {album && <p>{albums.find((a) => a.id === album)?.description}</p>}
      {ps.length > 0 && (
        <div className="cards projects">
          {ps.map((p) => (
            <Link key={p.id} href={"/portfolio/" + p.slug} className="project">
              {p.image && (
                <img loading="lazy" alt="" src={photo(p, false, 1280)} />
              )}
              <div>
                <small>
                  {[category(p), p.location].filter(Boolean).join(" · ")}
                </small>
                <h3>
                  {p.title} <ArrowUpRight />
                </h3>
              </div>
            </Link>
          ))}
        </div>
      )}
      {vs.length > 0 && (
        <>
          {ps.length > 0 && <h3 className="mt-12">Vídeos</h3>}
          <div className="cards videos">
            {vs.map((v, i) => (
              <a
                className="video"
                href={videoHref(v)}
                target="_blank"
                rel="noopener noreferrer"
                data-format={videoFormat(v.youtube)}
                key={v.id}
                onClick={(event) => {
                  // A âncora continua disponível se os scripts não iniciarem ou o navegador não tiver diálogo nativo.
                  if (
                    event.button !== 0 ||
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey ||
                    event.altKey ||
                    typeof HTMLDialogElement === "undefined" ||
                    typeof HTMLDialogElement.prototype.showModal !== "function"
                  )
                    return;
                  event.preventDefault();
                  open({ video: true, n: i });
                }}
              >
                <div>
                  <img
                    loading="lazy"
                    src={
                      v.image
                        ? photo(v, preview)
                        : "https://i.ytimg.com/vi/" +
                          v.youtube_id +
                          "/maxresdefault.jpg"
                    }
                    onError={(e) => {
                      const el = e.currentTarget;
                      if (!el.src.endsWith("/mqdefault.jpg"))
                        el.src =
                          "https://i.ytimg.com/vi/" +
                          v.youtube_id +
                          "/mqdefault.jpg";
                      else el.hidden = true;
                    }}
                    alt=""
                  />
                  <span className="round">
                    <Play size={18} fill="currentColor" />
                  </span>
                </div>
                <small>{category(v)}</small>
                <h3>{v.title}</h3>
              </a>
            ))}
          </div>
        </>
      )}
      {fs.length > 0 && (
        <div className="masonry">
          {fs.map((p, i) => (
            <button
              key={p.id}
              onClick={() => open({ video: false, n: i })}
              className="picture"
            >
              <img
                loading="lazy"
                width={p.width}
                height={p.height}
                src={photo(p, preview)}
                alt={p.title}
              />
              <Expand size={20} />
            </button>
          ))}
        </div>
      )}
      {!(ps.length + vs.length + fs.length) && (
        <p role="status">Nenhum resultado para este filtro.</p>
      )}
      {light && (
        <Lightbox
          items={light.video ? vs : fs}
          index={light.n}
          video={light.video}
          preview={preview}
          close={() => open(null)}
        />
      )}
    </div>
  );
}
