"use client";
import { useRef, useState, useEffect } from "react";
import { CloudUpload, LoaderCircle, X } from "lucide-react";
import type { Item } from "@/lib/model";
import { Modal } from "./modal";

async function optimize(f: File) {
  if (
    !["image/jpeg", "image/webp", "image/avif", "image/png"].includes(f.type) ||
    f.size > 25 * 1024 * 1024
  )
    throw Error("Use JPG, PNG, AVIF ou WebP de até 25 MB.");
  const pic = await createImageBitmap(f);
  try {
    if (pic.width * pic.height > 64000000)
      throw Error("A imagem excede 64 megapixels.");
    const scale = Math.min(1, 3000 / Math.max(pic.width, pic.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(pic.width * scale));
    canvas.height = Math.max(1, Math.round(pic.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("O navegador não conseguiu abrir a imagem.");
    ctx.drawImage(pic, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.94, 0.82, 0.68]) {
      const blob = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, "image/webp", quality),
      );
      if (blob && blob.size <= 4194304)
        return new File([blob], f.name, { type: blob.type });
    }
    throw Error("Reduza o tamanho da imagem para envio.");
  } finally {
    pic.close();
  }
}
function ReviewPhoto({ file }: { file: File }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    ref.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={ref} alt={file.name} loading="lazy" />;
}

export function Upload({
  onDone,
  multiple = false,
}: {
  onDone: (items: Item[]) => void;
  multiple?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [queue, stage] = useState<File[]>([]);
  const [progress, report] = useState(0);
  const [drag, hover] = useState(false);
  const [msg, note] = useState("");
  const [partial, keep] = useState<Item[]>([]);
  function acceptPartial() {
    onDone(partial);
    keep([]);
    note("");
  }
  const busy = progress > 0;
  function review(list: FileList | null) {
    if (!list?.length || busy) return;
    note("");
    const files = Array.from(list);
    if (!multiple && files.length > 1) {
      note("Escolha apenas uma imagem para este campo.");
      return;
    }
    if (
      files.some(
        (f) =>
          !["image/jpeg", "image/png", "image/avif", "image/webp"].includes(
            f.type,
          ) ||
          !f.size ||
          f.size > 25 * 1024 * 1024,
      )
    ) {
      note(
        "Escolha arquivos JPG, PNG, WebP ou AVIF válidos de até 25 MB cada.",
      );
      return;
    }
    stage(files);
  }
  async function send() {
    if (busy) return;
    const sent: Item[] = [],
      errors: string[] = [];
    for (const [index, file] of queue.entries()) {
      try {
        report(index + 1);
        const data = new FormData();
        data.append("file", await optimize(file));
        const response = await fetch("/admin/upload", {
          method: "POST",
          body: data,
        });
        const item = await response.json();
        if (!response.ok) throw Error(item.message);
        sent.push(item);
      } catch (e) {
        errors.push(
          file.name +
            " — " +
            (e instanceof Error ? e.message : "falha ao enviar"),
        );
      }
    }
    stage([]);
    report(0);
    note(errors.length ? errors.join(" · ") : "");
    if (sent.length && errors.length) keep(sent);
    else if (sent.length) onDone(sent);
  }
  return (
    <div className="iq-upload">
      <button
        className={"act" + (drag ? " dragging" : "")}
        type="button"
        disabled={busy}
        onDragOver={(e) => {
          e.preventDefault();
          hover(true);
        }}
        onDragLeave={() => hover(false)}
        onDrop={(e) => {
          e.preventDefault();
          hover(false);
          review(e.dataTransfer.files);
        }}
        onClick={() => input.current?.click()}
        title="Arraste aqui ou escolha no dispositivo"
      >
        <CloudUpload size={17} />
        {drag ? "Solte aqui" : multiple ? "Enviar imagens" : "Enviar foto"}
      </button>
      <input
        type="file"
        hidden
        ref={input}
        accept="image/jpeg,image/webp,image/png,image/avif"
        multiple={multiple}
        onChange={(e) => {
          review(e.currentTarget.files);
          e.currentTarget.value = "";
        }}
      />
      {partial.length > 0 && (
        <Modal title="Algumas imagens não foram enviadas" close={acceptPartial}>
          <p role="alert">{msg}</p>
          <div className="iq-footer">
            <button
              className="btn primary"
              type="button"
              onClick={acceptPartial}
            >
              Continuar com os arquivos enviados ({partial.length})
            </button>
          </div>
        </Modal>
      )}
      {msg && !partial.length && (
        <small role="alert" className="bad">
          {msg}
        </small>
      )}
      {queue.length > 0 && (
        <Modal title="Revisar envio" close={() => stage([])} locked={busy}>
          <p>
            Confira a seleção. Os arquivos só vão para a biblioteca quando você
            confirmar o envio.
          </p>
          <div className={"iq-proof" + (queue.length === 1 ? " single" : "")}>
            {queue.map((file, i) => (
              <div key={i}>
                <ReviewPhoto file={file} />
                <span title={file.name}>{file.name}</span>
                {queue.length > 1 && (
                  <button
                    type="button"
                    disabled={busy}
                    className="icon-btn"
                    aria-label={"Retirar " + file.name}
                    onClick={() => stage(queue.filter((_, j) => i !== j))}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="iq-footer">
            <button
              type="button"
              className="act"
              disabled={busy}
              onClick={() => stage([])}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={busy}
              onClick={send}
            >
              {busy ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Enviando {progress} de {queue.length}
                </>
              ) : queue.length === 1 ? (
                "Enviar imagem"
              ) : (
                "Enviar " + queue.length + " imagens"
              )}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
