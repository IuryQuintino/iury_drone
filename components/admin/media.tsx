"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CircleCheck,
  Images,
  ImageOff,
  Search,
  Expand,
  Trash2,
  LockKeyhole,
  Link2Off,
  X,
  ImagePlus,
  SlidersHorizontal,
} from "lucide-react";
import { mediaUrl, type Item } from "@/lib/model";
import {
  filterImages,
  unusedOnly,
  type Status,
  type MediaOrder,
} from "@/lib/media";
import { deleteFiles } from "@/app/admin/actions";
import { Modal } from "./modal";
import { Upload } from "./upload";

export function useLibrary(
  initial: Item[],
  onRemoved?: (ids: string[]) => void,
) {
  const [uploads, append] = useState<Item[]>([]);
  const [removed, hide] = useState<string[]>([]);
  const known = new Set([...removed, ...initial.map((x) => x.id)]);
  const items = [
    ...uploads.filter((x) => !known.has(x.id)),
    ...initial.filter((x) => !removed.includes(x.id)),
  ];
  function add(rows: Item[]) {
    append((list) => [...rows.map((row) => ({ ...row, uses: [] })), ...list]);
  }
  function forget(ids: string[]) {
    hide((list) => [...list, ...ids]);
    onRemoved?.(ids);
  }
  return { items, add, forget };
}
type Library = ReturnType<typeof useLibrary>;
const size = (item: Item) => item.width + " × " + item.height + " px";
const fileCount = (n: number) => (n === 1 ? "1 imagem" : n + " imagens");
function Thumb({
  src,
  alt = "",
  large = false,
}: {
  src: string;
  alt?: string;
  large?: boolean;
}) {
  const [failed, error] = useState("");
  return src === failed ? (
    <span className="no-thumb" title="Prévia indisponível">
      <ImageOff size={20} aria-label="Prévia indisponível" />
    </span>
  ) : (
    <img
      src={src}
      alt={alt}
      loading={large ? "eager" : "lazy"}
      decoding="async"
      onError={() => error(src)}
    />
  );
}

function Preview({
  item,
  close,
  choose,
  discard,
}: {
  item: Item;
  close: () => void;
  choose?: (id: string) => void;
  discard: () => void;
}) {
  return (
    <Modal title="Detalhes da imagem" close={close}>
      <div className="iq-full">
        <Thumb large src={mediaUrl(item.id, 1280, true)} alt={item.title} />
      </div>
      <div className="iq-details">
        <strong>{item.title}</strong>
        <small>{size(item)}</small>
      </div>
      {item.uses?.length === 0 ? (
        <p>Sem uso nos conteúdos salvos.</p>
      ) : (
        <div className="iq-uses">
          <strong>
            <LockKeyhole size={15} /> Em uso
          </strong>
          {item.uses?.map((use, i) => (
            <div key={i}>{use}</div>
          ))}
          <small>
            Para excluir, troque ou remova a imagem de cada local acima e salve
            as alterações.
          </small>
        </div>
      )}
      <div className="iq-footer">
        {item.uses?.length === 0 && (
          <button type="button" className="act danger" onClick={discard}>
            <Trash2 size={16} />
            Excluir
          </button>
        )}
        {choose ? (
          <button
            type="button"
            className="btn primary"
            onClick={() => choose(item.id)}
          >
            <Check size={16} />
            Usar imagem
          </button>
        ) : (
          <button type="button" className="act" onClick={close}>
            Voltar
          </button>
        )}
      </div>
    </Modal>
  );
}

const tabs = [
  ["all", "Todas"],
  ["free", "Sem uso"],
  ["used", "Em uso"],
] as const;
function Gallery({
  library,
  current,
  choose,
  lock,
}: {
  library: Library;
  current?: string;
  choose?: (id: string) => void;
  lock?: (busy: boolean) => void;
}) {
  const { items, forget } = library;
  const router = useRouter();
  const [query, search] = useState("");
  const [status, filter] = useState<Status>("all");
  const [order, sort] = useState<MediaOrder>("recent");
  const [selected, mark] = useState<string[]>([]);
  const [preview, view] = useState<string>("");
  const [deleting, confirm] = useState<Item[]>([]);
  const [busy, wait] = useState(false);
  const [msg, note] = useState("");
  const [amount, limit] = useState(36);
  const filtered = filterImages(items, query, status, order);
  const shown = filtered.slice(0, amount);
  const free = items.filter((i) => i.uses?.length === 0).length;
  const counts = { all: items.length, free, used: items.length - free };
  const checked = unusedOnly(items, selected);
  const available = unusedOnly(
    shown,
    shown.map((x) => x.id),
  ).slice(0, 50);
  const focused = items.find((x) => x.id === preview);
  function changeStatus(v: Status) {
    filter(v);
    limit(36);
    mark([]);
    note("");
  }
  function ask(files: Item[]) {
    view("");
    confirm(files);
    note("");
  }
  async function remove() {
    if (busy || !deleting.length) return;
    wait(true);
    lock?.(true);
    try {
      const { deleted, failed } = await deleteFiles(
        deleting.map((item) => item.id),
      );
      forget(deleted);
      mark([]);
      const messages = failed.map(
        ({ id, message }) =>
          (deleting.find((x) => x.id === id)?.title || "Imagem") +
          " — " +
          message,
      );
      if (deleted.length)
        messages.unshift(
          deleted.length === 1
            ? "Imagem excluída."
            : deleted.length + " imagens excluídas.",
        );
      note(messages.join(" "));
    } catch {
      note(
        "Não foi possível confirmar a exclusão. Confira a biblioteca antes de tentar de novo.",
      );
    } finally {
      wait(false);
      lock?.(false);
      confirm([]);
      router.refresh();
    }
  }
  return (
    <div className="iq-gallery">
      <div className="iq-tools">
        <div className="iq-filter">
          {tabs.map(([key, label]) => (
            <button
              type="button"
              key={key}
              aria-pressed={key === status}
              onClick={() => changeStatus(key)}
            >
              {label} <span>{counts[key]}</span>
            </button>
          ))}
        </div>
        <div className="iq-find">
          <Search size={17} />
          <input
            type="search"
            aria-label="Buscar imagens"
            placeholder="Nome ou local de uso"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              limit(36);
              mark([]);
            }}
          />
        </div>
        <div className="iq-sort">
          <SlidersHorizontal size={15} />
          <select
            aria-label="Ordenar imagens"
            value={order}
            onChange={(e) => {
              sort(e.target.value as MediaOrder);
              mark([]);
            }}
          >
            <option value="recent">Mais recentes</option>
            <option value="oldest">Mais antigas</option>
            <option value="name">Nome A–Z</option>
          </select>
        </div>
      </div>
      {!choose && (
        <div className={"iq-line" + (checked.length ? " has-selection" : "")}>
          {checked.length ? (
            <>
              <strong>{checked.length} de 50 selecionadas</strong>
              <button type="button" className="act" onClick={() => mark([])}>
                Limpar seleção
              </button>
              <button
                type="button"
                className="act danger"
                onClick={() => ask(checked)}
              >
                <Trash2 size={16} />
                Excluir seleção
              </button>
            </>
          ) : (
            <small>
              {status === "free"
                ? "Sem vínculo com conteúdos salvos, inclusive rascunhos."
                : "O cadeado protege as imagens em uso. Toque nele para ver os vínculos."}
            </small>
          )}
          {status === "free" && available.length > 0 && !checked.length && (
            <button
              className="act"
              type="button"
              onClick={() => mark(available.map((x) => x.id))}
            >
              {shown.length > 50
                ? "Selecionar as primeiras 50"
                : "Selecionar " + fileCount(available.length)}
            </button>
          )}
        </div>
      )}
      {msg && (
        <div role="status" className="iq-note">
          {msg}
          <button
            type="button"
            aria-label="Dispensar aviso"
            onClick={() => note("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {!filtered.length ? (
        <div className="iq-empty">
          <Images size={34} />
          <strong>
            {!items.length
              ? "Sua biblioteca está vazia"
              : query
                ? "Nenhuma imagem encontrada"
                : status === "free"
                  ? "Todas as imagens estão em uso"
                  : "Nenhuma imagem vinculada"}
          </strong>
          <small>
            {items.length
              ? "Tente outro filtro ou nome."
              : choose
                ? "Volte ao campo e use o botão de envio."
                : "Envie uma foto para começar."}
          </small>
        </div>
      ) : (
        <div className="iq-grid">
          {shown.map((item) => {
            const active = item.id === current,
              free = item.uses?.length === 0,
              ticked = selected.includes(item.id);
            const open = () => view(item.id);
            return (
              <div
                key={item.id}
                className={"iq-tile" + (active || ticked ? " picked" : "")}
              >
                <button
                  type="button"
                  className="iq-tile-pick"
                  title={item.title}
                  aria-label={(choose ? "Escolher " : "Ver ") + item.title}
                  aria-pressed={choose ? active : undefined}
                  onClick={() => (choose ? choose(item.id) : open())}
                >
                  <span className="iq-thumb">
                    <Thumb src={mediaUrl(item.id, 480, true)} />
                    {active && (
                      <span className="iq-current">
                        <CircleCheck size={14} /> Atual
                      </span>
                    )}
                  </span>
                  <strong>{item.title}</strong>
                  <small>{size(item)}</small>
                </button>
                {!choose && free && (
                  <button
                    type="button"
                    className="iq-mark"
                    aria-pressed={ticked}
                    aria-label={"Selecionar " + item.title}
                    disabled={checked.length >= 50 && !ticked}
                    onClick={() =>
                      mark(
                        ticked
                          ? selected.filter((id) => id !== item.id)
                          : [...selected, item.id],
                      )
                    }
                  >
                    {ticked && <Check size={15} />}
                  </button>
                )}
                <button
                  type="button"
                  className="icon-btn iq-expand"
                  title="Ampliar imagem"
                  aria-label={"Ampliar " + item.title}
                  onClick={open}
                >
                  <Expand size={15} />
                </button>
                <div className="iq-bottom">
                  <button
                    type="button"
                    className={"iq-use" + (free ? "" : " locked")}
                    title={item.uses?.join(" · ")}
                    onClick={open}
                  >
                    {free ? (
                      <>
                        <span />
                        Sem uso
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={13} />
                        Em uso
                        {item.uses && item.uses.length > 1
                          ? " · " + item.uses.length
                          : ""}
                      </>
                    )}
                  </button>
                  {free && (
                    <button
                      type="button"
                      className="icon-btn danger"
                      aria-label={"Excluir " + item.title}
                      title="Excluir imagem"
                      onClick={() => ask([item])}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {filtered.length > amount && (
        <button
          type="button"
          className="act iq-more"
          onClick={() => limit(amount + 36)}
        >
          Mostrar mais · {filtered.length - amount} restantes
        </button>
      )}
      {focused && (
        <Preview
          item={focused}
          close={() => view("")}
          choose={choose}
          discard={() => ask([focused])}
        />
      )}
      {!!deleting.length && (
        <Modal
          title={
            deleting.length === 1
              ? "Excluir imagem?"
              : "Excluir " + fileCount(deleting.length) + "?"
          }
          close={() => confirm([])}
          locked={busy}
        >
          <p>
            A exclusão é permanente e remove{" "}
            {deleting.length === 1 ? "o arquivo" : "os arquivos"} do
            armazenamento. Confira a seleção antes de continuar.
          </p>
          <div className="iq-checks">
            {deleting.map((i) => (
              <div key={i.id}>
                <Thumb src={mediaUrl(i.id, 240, true)} />
                <span>
                  {i.title}
                  <small>{size(i)}</small>
                </span>
              </div>
            ))}
          </div>
          <div className="iq-footer">
            <button
              type="button"
              className="act"
              disabled={busy}
              onClick={() => confirm([])}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn iq-destroy"
              disabled={busy}
              onClick={remove}
            >
              <Trash2 size={16} />
              {busy ? "Excluindo…" : "Excluir definitivamente"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

type FieldProps = {
  library: Library;
  label: string;
  value: string;
  onChange: (id: string) => void;
  fallback?: string;
  fallbackLabel?: string;
  multiple?: boolean;
  onBatch?: (list: Item[]) => void;
};
export function ImageField({
  library,
  label,
  value,
  onChange,
  fallback,
  fallbackLabel,
  multiple,
  onBatch,
}: FieldProps) {
  const [open, toggle] = useState(false);
  const [busy, lock] = useState(false);
  const chosen = library.items.find((x) => x.id === value);
  const src = value ? mediaUrl(value, 480, true) : fallback;
  const title =
    chosen?.title ||
    (value ? "Arquivo indisponível" : fallbackLabel || "Sem imagem");
  function choose(id: string) {
    onChange(id);
    toggle(false);
  }
  return (
    <div className="iq-field full">
      <div className="iq-field-label">
        <span className="field-label">{label}</span>
        {value && (
          <button
            type="button"
            title="Desvincula deste campo e mantém a imagem na biblioteca"
            onClick={() => onChange("")}
          >
            <Link2Off size={14} />
            {fallback ? "Usar padrão" : "Desvincular"}
          </button>
        )}
      </div>
      <div className="iq-choice">
        <button
          type="button"
          className="iq-selected"
          aria-label={"Escolher " + label}
          onClick={() => toggle(true)}
        >
          <span className="iq-mini">
            {src ? <Thumb src={src} alt="" /> : <ImagePlus size={22} />}
          </span>
          <span>
            <strong title={title}>{title}</strong>
            <small>
              {chosen
                ? size(chosen)
                : fallback
                  ? "Imagem padrão"
                  : "Escolha uma foto da biblioteca"}
            </small>
          </span>
        </button>
        <div className="iq-access">
          <button type="button" className="act" onClick={() => toggle(true)}>
            <Images size={16} />
            Biblioteca
          </button>
          <Upload
            multiple={multiple}
            onDone={(rows) => {
              library.add(rows);
              choose(rows[0].id);
              onBatch?.(rows);
            }}
          />
        </div>
      </div>
      {open && (
        <Modal
          title={"Escolher imagem · " + label.replace(/ \*$/, "")}
          wide
          locked={busy}
          close={() => toggle(false)}
        >
          <Gallery
            library={library}
            current={value}
            choose={choose}
            lock={lock}
          />
        </Modal>
      )}
    </div>
  );
}

export function Files({ items }: { items: Item[] }) {
  const library = useLibrary(items);
  const [message, note] = useState("");
  return (
    <div className="iq-files">
      <div className="toolbar">
        <div>
          <span className="admin-eyebrow">Acervo</span>
          <h1>Biblioteca de imagens</h1>
        </div>
        <Upload
          multiple
          onDone={(list) => {
            library.add(list);
            note(
              list.length === 1
                ? "Imagem enviada."
                : list.length + " imagens enviadas.",
            );
          }}
        />
      </div>
      <p>
        Arraste os arquivos para o botão de envio ou escolha no dispositivo.
        JPG, PNG, WebP e AVIF de até 25 MB cada.
      </p>
      {message && (
        <div className="iq-note" role="status">
          {message}
          <button
            type="button"
            aria-label="Dispensar aviso"
            onClick={() => note("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <Gallery library={library} />
    </div>
  );
}
