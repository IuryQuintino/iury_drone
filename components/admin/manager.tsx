"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Pencil, Eye, X, ArrowUp, ArrowDown } from "lucide-react";
import { modules, type Field } from "@/lib/modules";
import {
  mediaUrl,
  photo,
  slugify,
  videoMeta,
  videoFormat,
  videoLabels,
  isVideoChoice,
  instagramReel,
  type Item,
  type Site,
} from "@/lib/model";
import { save, remove } from "@/app/admin/actions";
import { Player } from "@/components/collection";
import { ImageField, useLibrary } from "./media";
const names: Record<string, string> = {
  inicio: "Abertura",
  sobre: "Sobre",
  portfolio: "Portfólio",
  galeria: "Galeria",
  servicos: "Serviços",
  equipamentos: "Equipamentos",
  depoimentos: "Depoimentos",
  instagram: "Instagram",
  diferenciais: "Diferenciais",
  contato: "Contato",
};
type Values = Record<
  string,
  string | number | boolean | string[] | null | undefined
>;
function readVideo(k: string, url?: string): Values {
  const meta = videoMeta(url);
  return {
    [k]: meta?.canonical || url || "",
    [k + "_format"]: meta?.choice || "auto",
  };
}
function initial(d: Site, item?: Item): Values {
  if (!item) return { position: 0 };
  return {
    ...item,
    ...readVideo("youtube", item.youtube),
    videos_list: d.project_videos
      .filter((x) => x.project_id === item.id)
      .map((x) => x.video_id!),
    photos_list: [...d.project_photos, ...d.album_photos]
      .filter((x) => x.project_id === item.id || x.album_id === item.id)
      .map((x) => x.photo_id!),
    albums_list: d.album_photos
      .filter((x) => x.photo_id === item.id)
      .map((x) => x.album_id!),
  };
}
function Relations({
  label,
  rows,
  ids,
  update,
}: {
  label: string;
  rows: Item[];
  ids: string[];
  update: (ids: string[]) => void;
}) {
  const list = [
    ...ids.flatMap((id) => rows.filter((x) => x.id === id)),
    ...rows.filter((x) => !ids.includes(x.id)),
  ];
  function move(i: number, step: number) {
    const next = [...ids];
    next.splice(i, 1);
    next.splice(i + step, 0, ids[i]);
    update(next);
  }
  return (
    <fieldset className="full">
      <legend>{label}</legend>
      <div className="options">
        {!list.length && <small>Nenhum item cadastrado.</small>}
        {list.map((row) => {
          const index = ids.indexOf(row.id);
          return (
            <div className="option" key={row.id}>
              <label>
                <input
                  type="checkbox"
                  checked={index >= 0}
                  onChange={(e) =>
                    update(
                      e.target.checked
                        ? [...ids, row.id]
                        : ids.filter((x) => x !== row.id),
                    )
                  }
                />
                {row.image && (
                  <img
                    loading="lazy"
                    src={mediaUrl(row.image, 240, true)}
                    alt=""
                  />
                )}
                {row.title} {!row.published && " (rascunho)"}
              </label>
              {index >= 0 && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    aria-label="Mover para cima"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Mover para baixo"
                    disabled={index === ids.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
export function Manager({
  name,
  d,
  create,
}: {
  name: string;
  d: Site;
  create: boolean;
}) {
  const m = modules[name],
    settings = name === "configuracoes",
    table = m.table;
  const rows = table === "site_settings" ? [] : d[table];
  const router = useRouter();
  const [editing, edit] = useState(settings || (create && !m.fixed));
  const [v, values] = useState<Values>(
    settings
      ? {
          ...Object.fromEntries(
            ["id", ...m.fields.map((f) => f.name)].map((k) => [
              k,
              d.settings[k as keyof typeof d.settings] as Values[string],
            ]),
          ),
          ...readVideo("hero_youtube", d.settings.hero_youtube),
        }
      : { position: 0 },
  );
  const library = useLibrary(d.media, (ids) => {
    values((prev) => {
      const next = { ...prev };
      for (const f of m.fields)
        if (f.kind === "image" && ids.includes(String(prev[f.name])))
          next[f.name] = "";
      return next;
    });
  });
  const [busy, wait] = useState(false),
    [msg, note] = useState(""),
    [search, query] = useState("");
  const [status, filterStatus] = useState("all");
  const filtered = rows.filter(
    (x) =>
      (status === "all" ||
        (status === "published"
          ? x.published
          : status === "draft"
            ? !x.published && !x.archived
            : x.archived)) &&
      ((x.code ? names[x.code] + " " : "") + x.title)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const [batch, batchSet] = useState<{ id: string; alt: string }[]>([]);
  const [fixedSlug, lock] = useState(false);
  const bulk = name === "fotografias" && !v.id && batch.length > 0;
  function set(k: string, value: Values[string]) {
    values((old) => ({
      ...old,
      [k]: value,
      ...(k === "youtube" || k === "hero_youtube"
        ? { [k + "_format"]: "auto" }
        : {}),
      ...(k === "title" && name === "projetos" && !fixedSlug
        ? { slug: slugify(String(value)) }
        : {}),
      ...(k === "archived" && value ? { published: false } : {}),
      ...(k === "published" && value ? { archived: false } : {}),
    }));
  }
  function start(x?: Item) {
    values(x ? initial(d, x) : { position: 0 });
    edit(true);
    lock(!!x);
    note("");
    batchSet([]);
    window.scrollTo(0, 0);
  }
  function finish() {
    if (!settings) edit(false);
    batchSet([]);
    if (create) router.replace("/admin/" + name);
    router.refresh();
    window.scrollTo(0, 0);
  }
  async function submit() {
    if (
      !bulk &&
      m.fields.some((f) => f.kind === "image" && f.required && !v[f.name])
    ) {
      note(
        "Escolha uma imagem da biblioteca ou envie uma foto antes de salvar.",
      );
      return;
    }
    wait(true);
    note("");
    try {
      const jobs = bulk
        ? batch.map((p, i) => ({
            ...v,
            image: p.id,
            title: p.alt,
            position: Number(v.position || 0) + i,
          }))
        : [v];
      for (let i = 0; i < jobs.length; i++) {
        const result = await save(name, jobs[i]);
        if (!result.ok) {
          if (bulk) batchSet(batch.slice(i));
          note(result.message);
          return;
        }
      }
      note(bulk ? jobs.length + " fotografias salvas." : "Alterações salvas.");
      finish();
    } catch {
      note(
        "Não foi possível confirmar a gravação. Atualize a página antes de tentar novamente.",
      );
    } finally {
      wait(false);
    }
  }
  function field(f: Field) {
    const { name: k, kind } = f;
    if (name === "secoes" && v.code === "inicio" && k === "image") return null;
    const val = String(v[k] ?? ""),
      label = f.label + (f.required ? " *" : "");
    if (kind === "relation")
      return (
        <Relations
          key={k}
          label={label}
          ids={(v[k] as string[]) || []}
          rows={
            k === "photos_list"
              ? d.photos
              : k === "albums_list"
                ? d.albums
                : d.videos
          }
          update={(a) => set(k, a)}
        />
      );
    if (kind === "image") {
      const multi = name === "fotografias" && !v.id;
      const defaults: Record<string, string> = {
        logo: "/marca/horizontal.webp",
        square: "/marca/quadrada.webp",
        share: v.square
          ? mediaUrl(String(v.square), 480, true)
          : "/marca/quadrada.webp",
        cover:
          d.settings.appearance?.look === "alternativa"
            ? "/montanhas-ia.webp"
            : "/montanhas.webp",
      };
      const fallback = settings
        ? defaults[k]
        : v.illustration
          ? "/ilustracoes/" + v.illustration + ".webp"
          : undefined;
      if (!bulk)
        return (
          <ImageField
            key={k}
            label={label}
            value={val}
            library={library}
            fallback={fallback}
            fallbackLabel={
              fallback
                ? v.illustration
                  ? "Ilustração inicial"
                  : "Usar imagem padrão"
                : undefined
            }
            multiple={multi}
            onChange={(id) => {
              set(k, id);
              note("");
            }}
            onBatch={(items) => {
              if (multi)
                batchSet(
                  items.length > 1
                    ? items.map((i) => ({ id: i.id, alt: "" }))
                    : [],
                );
            }}
          />
        );
      return (
        <div key={k} className="panel full stack">
          <strong>{batch.length} fotografias</strong>
          <button
            className="act"
            type="button"
            onClick={() => {
              batchSet([]);
              set(k, "");
            }}
          >
            Cancelar lote
          </button>
          {batch.map((p, i) => (
            <div className="batch" key={p.id}>
              <img alt="" src={mediaUrl(p.id, 240, true)} />
              <label>
                Texto alternativo {i + 1} *
                <input
                  required
                  maxLength={500}
                  value={p.alt}
                  onChange={(e) =>
                    batchSet(
                      batch.map((x) =>
                        x.id === p.id ? { ...x, alt: e.target.value } : x,
                      ),
                    )
                  }
                />
              </label>
            </div>
          ))}
          <small>
            Legenda, categoria, álbuns e localização serão comuns ao lote. A
            ordem segue a seleção.
          </small>
        </div>
      );
    }
    if (kind === "check")
      return (
        <label key={k} className="tick">
          <input
            type="checkbox"
            checked={!!v[k]}
            onChange={(e) => set(k, e.target.checked)}
          />
          {k === "published" && name === "secoes" ? "Exibir seção" : label}
        </label>
      );
    if (kind === "category")
      return (
        <label key={k}>
          {label}
          <select value={val} onChange={(e) => set(k, e.target.value)}>
            <option value="">Sem categoria</option>
            {d.categories.map((c) => (
              <option value={c.id} key={c.id}>
                {c.title}
                {!c.published ? " · inativa" : ""}
              </option>
            ))}
          </select>
        </label>
      );
    if (kind === "long")
      return (
        <label key={k} className="full">
          {label}
          <textarea
            rows={5}
            required={f.required}
            maxLength={10000}
            value={val}
            onChange={(e) => set(k, e.target.value)}
          />
        </label>
      );
    if (kind === "youtube") {
      const choice = v[k + "_format"];
      const info = videoMeta(val, isVideoChoice(choice) ? choice : "auto");
      return (
        <div key={k} className="full video-settings">
          <label>
            {label}
            <input
              required={f.required}
              type="url"
              maxLength={500}
              placeholder="https://www.youtube.com/shorts/…"
              value={val}
              onChange={(e) => set(k, e.target.value.trim())}
            />
          </label>
          {info ? (
            <>
              <div className="format-row">
                <div aria-live="polite">
                  <strong>
                    {info.shorts ? "YouTube Shorts" : "YouTube"} ·{" "}
                    {videoLabels[info.format]}
                  </strong>
                  <small>Identificador · {info.id}</small>
                </div>
                <label>
                  Formato do vídeo
                  <select
                    value={info.choice}
                    onChange={(e) => set(k + "_format", e.target.value)}
                  >
                    <option value="auto">Automático pelo link</option>
                    {Object.entries(videoLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="watch-preview">
                <Player id={info.id} format={info.format} auto={false} />
              </div>
              <small>
                Links /shorts/ usam 9:16. Se a proporção for diferente, escolha
                o formato acima.
              </small>
            </>
          ) : (
            val && (
              <small className="bad">
                Use uma URL do YouTube, youtu.be ou Shorts.
              </small>
            )
          )}
        </div>
      );
    }
    if (bulk && k === "title") return null;
    return (
      <label key={k}>
        {label}
        <input
          type={
            kind === "link"
              ? "url"
              : kind === "date" || kind === "email" || kind === "number"
                ? kind
                : "text"
          }
          required={f.required}
          min={k === "rating" ? 1 : 0}
          max={k === "rating" ? 5 : 999999}
          maxLength={kind === "slug" ? 130 : 500}
          value={val}
          onChange={(e) => {
            if (kind === "slug") lock(true);
            set(k, e.target.value);
          }}
        />
        {kind === "slug" && <small>/portfolio/{val}</small>}
        {kind === "link" && instagramReel(val) && (
          <small>Instagram Reel · capa vertical 9:16</small>
        )}
      </label>
    );
  }
  return (
    <>
      <div className="toolbar">
        <div>
          <span className="admin-eyebrow">
            {settings
              ? "Personalização"
              : editing
                ? v.id
                  ? "Editar"
                  : "Adicionar"
                : "Gerenciar"}
          </span>
          <h1>{m.label}</h1>
        </div>
        {!m.fixed && !editing && (
          <button className="btn primary" onClick={() => start()}>
            <Plus size={17} />
            Adicionar
          </button>
        )}
        {editing && !settings && (
          <button
            className="act"
            onClick={() => {
              note("");
              finish();
            }}
          >
            <X size={16} />
            Cancelar
          </button>
        )}
      </div>
      {msg && (
        <div className="notice" role="status">
          {msg}
          {msg === "Registro excluído." &&
            m.fields.some((f) => f.kind === "image") && (
              <>
                {" "}
                <Link href="/admin/arquivos" className="text-link">
                  Revisar imagens na biblioteca →
                </Link>
              </>
            )}
        </div>
      )}
      {settings && (
        <p className="mb-6">
          <Link href="/admin/aparencia" className="text-link">
            Personalizar cores, fundos e animações →
          </Link>
          <br />
          Para editar a apresentação, os títulos e a visibilidade, abra{" "}
          <Link className="text-link" href="/admin/secoes">
            Seções e textos
          </Link>
          .
        </p>
      )}
      {editing ? (
        <form
          className="form-grid panel"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {name === "secoes" && v.code === "inicio" && (
            <Link className="text-link full" href="/admin/aparencia">
              Trocar as capas de computador e celular →
            </Link>
          )}
          {name === "secoes" && (
            <p className="full">
              {names[String(v.code)]} ·{" "}
              {v.code === "inicio"
                ? "O título é o texto pequeno acima do slogan. Edite o slogan em Configurações."
                : v.code === "diferenciais"
                  ? "Um diferencial por linha."
                  : "A ordem se aplica à página inicial."}
            </p>
          )}
          {m.fields.map(field)}
          <div className="full flex flex-wrap gap-4 items-center">
            <button disabled={busy} className="btn primary">
              {busy
                ? "Salvando…"
                : bulk
                  ? "Salvar fotografias"
                  : "Salvar alterações"}
            </button>
            {!settings && (
              <button
                type="button"
                className="act"
                onClick={() => {
                  note("");
                  finish();
                }}
              >
                Cancelar
              </button>
            )}
            {msg && <small>{msg}</small>}
          </div>
        </form>
      ) : (
        <>
          <div className="iq-list-tools">
            <input
              type="search"
              aria-label="Pesquisar"
              placeholder="Pesquisar por nome ou título"
              value={search}
              onChange={(e) => query(e.target.value)}
            />
            <select
              value={status}
              aria-label="Filtrar por situação"
              onChange={(e) => filterStatus(e.target.value)}
            >
              <option value="all">Todos ({rows.length})</option>
              <option value="published">Publicados</option>
              <option value="draft">Rascunhos</option>
              {name === "projetos" && (
                <option value="archived">Arquivados</option>
              )}
            </select>
          </div>
          {name === "servicos" && (
            <p className="mt-5">
              Publique somente os serviços que você oferece. As imagens iniciais
              são ilustrativas.
            </p>
          )}
          <div className="record-list">
            {!filtered.length && (
              <p>
                {rows.length
                  ? "Nenhum resultado para os filtros escolhidos."
                  : "Nenhum registro cadastrado."}
              </p>
            )}
            {filtered.map((x) => (
              <article key={x.id} className="record">
                <small>{x.position}</small>
                {(x.image || x.illustration || x.youtube_id) && (
                  <img
                    data-format={
                      x.youtube_id
                        ? videoFormat(x.youtube)
                        : instagramReel(x.link)
                          ? "portrait"
                          : undefined
                    }
                    src={photo(x, true, 240)}
                    loading="lazy"
                    alt=""
                  />
                )}
                <div className="grow">
                  <strong>
                    {x.code ? names[x.code] + " · " : ""}
                    {x.title}
                  </strong>
                  {x.youtube_id && (
                    <small>{videoLabels[videoFormat(x.youtube)]}</small>
                  )}
                  <small className={x.published ? "live" : ""}>
                    {x.archived
                      ? "Arquivado"
                      : x.published
                        ? "Publicado"
                        : "Rascunho"}
                    {x.featured ? " · Destaque" : ""}
                  </small>
                </div>
                <div className="actions">
                  {name === "projetos" && (
                    <Link
                      className="act"
                      href={"/admin/projetos/" + x.id}
                      target="_blank"
                    >
                      <Eye size={16} />
                      Prévia
                    </Link>
                  )}
                  <button className="act" onClick={() => start(x)}>
                    <Pencil size={15} />
                    Editar
                  </button>
                  {!m.fixed && (
                    <button
                      className="act danger"
                      aria-label={"Excluir " + x.title}
                      disabled={busy}
                      onClick={async () => {
                        if (
                          !confirm(
                            "Excluir “" +
                              x.title +
                              "” e seus vínculos? Os arquivos ficarão na biblioteca.",
                          )
                        )
                          return;
                        wait(true);
                        try {
                          const r = await remove(name, x.id);
                          note(r.ok ? "Registro excluído." : r.message);
                          router.refresh();
                        } finally {
                          wait(false);
                          window.scrollTo(0, 0);
                        }
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
