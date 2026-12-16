"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Monitor,
  Smartphone,
  Save,
  RotateCcw,
  ArrowUpRight,
} from "lucide-react";
import { type Item, type Settings } from "@/lib/model";
import {
  type Theme,
  backgroundUrl,
  defaultTheme,
  theme,
  palette,
  contrastRatio,
} from "@/lib/theme";
import { saveAppearance } from "@/app/admin/actions";
import { Cover } from "../cover";
import { ImageField, useLibrary } from "./media";
type Props = { settings: Settings; items: Item[]; eyebrow: string };
type Keys<T> = {
  [K in keyof Theme]: Theme[K] extends T ? K : never;
}[keyof Theme];
export function Appearance({ settings, items, eyebrow }: Props) {
  const router = useRouter();
  const [t, modify] = useState(() => theme(settings));

  const [cover, setCover] = useState(settings.cover || "");
  const [mobile, setMobile] = useState(settings.mobile_cover || "");
  const [msg, note] = useState(""),
    [busy, wait] = useState(false),
    [phone, simulate] = useState(false),
    [revision, replay] = useState(0);
  const library = useLibrary(items, (ids) => {
    if (ids.includes(cover)) setCover("");
    if (ids.includes(mobile)) setMobile("");
    note("");
  });
  const reduced = useReducedMotion();
  function update<K extends keyof Theme>(key: K, value: Theme[K]) {
    modify((prev) => ({ ...prev, [key]: value }));
    note("");
  }
  function color(key: Keys<string>, label: string) {
    return (
      <label className="swatch">
        {label}
        <input
          type="color"
          value={t[key]}
          onChange={(e) => update(key, e.target.value)}
        />
        <small>{t[key]}</small>
      </label>
    );
  }
  function select(
    key: Keys<string>,
    label: string,
    options: Record<string, string>,
  ) {
    return (
      <label>
        {label}
        <select value={t[key]} onChange={(e) => update(key, e.target.value)}>
          {Object.entries(options).map(([k, v]) => (
            <option value={k} key={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function range(
    key: Keys<number>,
    label: string,
    min: number,
    max: number,
    unit = "%",
  ) {
    return (
      <label>
        {label}{" "}
        <output>
          {t[key]}
          {unit}
        </output>
        <input
          type="range"
          min={min}
          max={max}
          value={t[key]}
          onChange={(e) => update(key, Number(e.target.value))}
        />
      </label>
    );
  }
  function toggle(key: Keys<boolean>, label: string) {
    return (
      <label className="tick">
        <input
          type="checkbox"
          checked={t[key]}
          onChange={(e) => update(key, e.target.checked)}
        />
        {label}
      </label>
    );
  }
  function textField(
    key: Keys<string>,
    label: string,
    max = 60,
    optional = false,
  ) {
    const props = { required: !optional, value: t[key], maxLength: max };
    return (
      <label>
        {label}
        {max > 100 ? (
          <textarea
            {...props}
            rows={key === "privacy" ? 10 : 3}
            onChange={(e) => update(key, e.target.value)}
          />
        ) : (
          <input {...props} onChange={(e) => update(key, e.target.value)} />
        )}
      </label>
    );
  }
  function upload(forPhone: boolean) {
    const choose = (v: string) => {
      (forPhone ? setMobile : setCover)(v);
      simulate(forPhone);
      note("");
    };
    const title = forPhone ? "Capa exclusiva para celular" : "Capa principal";
    return (
      <ImageField
        library={library}
        label={title}
        value={forPhone ? mobile : cover}
        onChange={choose}
        fallback={backgroundUrl(
          { ...settings, cover: forPhone ? cover : undefined, appearance: t },
          true,
        )}
        fallbackLabel={
          forPhone ? "Reutilizar capa principal" : "Montanhas · capa padrão"
        }
      />
    );
  }
  const enough =
    [t.foreground, t.secondary, t.accent].every((c) =>
      [t.background, t.surface].every((b) => contrastRatio(c, b) >= 4.5),
    ) && contrastRatio(t.accent, "#041822") >= 4.5;
  async function submit() {
    if (!settings.id) return;
    wait(true);
    note("");
    try {
      const r = await saveAppearance(
        settings.id,
        t,
        cover || null,
        mobile || null,
      );
      note(r.ok ? "Aparência publicada." : r.message);
      if (r.ok) router.refresh();
    } catch {
      note("Confira sua conexão e entre novamente no painel.");
    } finally {
      wait(false);
    }
  }
  const animated = t.motion !== "nenhuma" && !reduced;
  return (
    <>
      <div className="toolbar">
        <div>
          <span className="admin-eyebrow">Personalização</span>
          <h1>Aparência</h1>
        </div>
        <Link className="act" href="/" target="_blank">
          Abrir site <ArrowUpRight size={17} />
        </Link>
      </div>
      <p>
        Personalize a capa e confira a prévia. Edite a marca em{" "}
        <Link className="text-link" href="/admin/configuracoes">
          Configurações
        </Link>{" "}
        e os fundos em{" "}
        <Link className="text-link" href="/admin/secoes">
          Seções e textos
        </Link>
        .
      </p>
      <form
        className="studio"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="studio-controls stack">
          <details open>
            <summary>Capa e enquadramento</summary>
            <div className="stack">
              {upload(false)}
              {upload(true)}
              {select("look", "Tratamento da foto", {
                filme: "Cinema · cor e contraste",
                natural: "Natural",
                "preto-branco": "Preto e branco",
                alternativa: "Variação com IA · apenas para a capa padrão",
              })}
              {range("strength", "Escurecimento", 15, 85)}
              {range("focalX", "Foco horizontal no computador", 0, 100)}
              {range("focalY", "Foco vertical", 0, 100)}
              {range("mobileX", "Foco horizontal no celular", 0, 100)}
              <small>
                O enquadramento muda no eixo em que a foto ultrapassa a tela. A
                capa para celular entra em telas de até 700 px.
              </small>
            </div>
          </details>
          <details>
            <summary>Movimento e navegação</summary>
            <div className="stack">
              {select("motion", "Animações", {
                cinema: "Cinema",
                suave: "Suaves",
                nenhuma: "Desativadas",
              })}
              {toggle("film", "Mira de abertura no computador")}
              {toggle("progress", "Linha de progresso da rolagem")}
              {toggle("whatsapp", "WhatsApp flutuante")}
              {toggle("social", "Instagram na abertura")}
              {toggle("showQuote", "Orçamento no menu e na abertura")}
              {toggle("showPortfolio", "Portfólio na abertura")}
              <small>
                O site respeita a preferência de redução de movimento do
                dispositivo. A mira aparece no modo Cinema com texto à esquerda.
              </small>
            </div>
          </details>
          <details>
            <summary>Cores, fontes e layout</summary>
            <div className="stack">
              {color("accent", "Destaque")}
              {color("background", "Fundo")}
              {color("surface", "Fundo secundário")}
              {color("foreground", "Texto")}
              {color("secondary", "Texto secundário")}
              {select("style", "Tipografia dos títulos", {
                moderna: "Manrope",
                editorial: "Georgia",
                classica: "Arial",
              })}
              {select("position", "Alinhamento da abertura", {
                esquerda: "À esquerda",
                centro: "Centralizado",
                direita: "À direita",
              })}
              {range("scale", "Tamanho do slogan", 75, 110)}
              {range("radius", "Cantos arredondados", 0, 32, " px")}
              {range("columns", "Colunas da galeria no computador", 2, 4, "")}
            </div>
          </details>
          <details>
            <summary>Botões e mensagens</summary>
            <div className="stack">
              {textField("headerQuote", "Orçamento no menu e formulário", 28)}
              {textField("portfolio", "Botão do portfólio")}
              {textField("quote", "Botão de orçamento na abertura")}
              {textField("scroll", "Indicação de rolagem")}
              {textField("videoButton", "Iniciar vídeo")}
              {textField("conversation", "Link para contato")}
              {textField("emptyPortfolio", "Portfólio vazio", 300)}
              {textField("emptyGallery", "Galeria vazia", 300)}
              {textField("greeting", "Mensagem inicial do WhatsApp", 420)}
              {textField("contactNotice", "Aviso no formulário", 400)}
            </div>
          </details>
          <details>
            <summary>Rodapé e privacidade</summary>
            <div className="stack">
              {textField(
                "footerTag",
                "Frase no rodapé · vazio usa o slogan",
                220,
                true,
              )}
              {textField(
                "rights",
                "Titular dos direitos · vazio usa a marca",
                200,
                true,
              )}
              {textField(
                "privacy",
                "Política de privacidade personalizada",
                10000,
                true,
              )}
              <small>
                Insira o texto integral, sem HTML. Se deixar vazio, o site usará
                a política original. Confira o funcionamento dos serviços antes
                de publicar.
              </small>
            </div>
          </details>
        </div>
        <div className="studio-display stack">
          <div className="flex gap-2 items-center flex-wrap">
            <strong className="grow">Prévia da capa</strong>
            <button
              className="act"
              type="button"
              aria-pressed={!phone}
              aria-label="Ver no computador"
              onClick={() => simulate(false)}
            >
              <Monitor size={18} />
            </button>
            <button
              className="act"
              type="button"
              aria-pressed={phone}
              aria-label="Ver no celular"
              onClick={() => simulate(true)}
            >
              <Smartphone size={18} />
            </button>
            <button
              className="act"
              type="button"
              onClick={() => replay(revision + 1)}
              disabled={!animated}
              aria-label="Repetir prévia do movimento"
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <div
            style={palette(t)}
            className={
              "studio-preview " +
              (phone ? "phone " : "") +
              (t.look === "filme" ? "look-film " : "") +
              t.position
            }
          >
            <div className="mini-camera">
              <motion.div
                key={revision + "-" + t.motion}
                initial={
                  animated && t.motion === "cinema" ? { scale: 1.16 } : false
                }
                animate={{ scale: 1 }}
                transition={{ duration: 1.6 }}
              >
                <Cover
                  s={{
                    ...settings,
                    appearance: t,
                    cover,
                    mobile_cover: mobile,
                  }}
                  admin
                  phone={phone}
                  key={cover + mobile + phone + t.look}
                />
              </motion.div>
            </div>
            <motion.div
              className="mini-copy"
              key={"text" + revision + t.motion}
              initial={animated ? { y: 20, opacity: 0 } : false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <b>{eyebrow}</b>
              <strong>
                {settings.slogan ===
                "O extraordinário depende da perspectiva." ? (
                  <>
                    O extraordinário
                    <br />
                    depende da
                    <br />
                    <em style={{ color: "var(--cyan)", fontStyle: "normal" }}>
                      perspectiva.
                    </em>
                  </>
                ) : (
                  settings.slogan
                )}
              </strong>
              <div>
                {t.showPortfolio && <span>{t.portfolio}</span>}
                {t.showQuote && <span>{t.quote}</span>}
              </div>
            </motion.div>
          </div>
          <small>
            Prévia aproximada. As alterações só entram no site depois de salvar.
          </small>
          {!enough && (
            <p role="alert" className="bad">
              Aumente o contraste dos textos e do destaque com os fundos antes
              de publicar.
            </p>
          )}
          <button className="btn primary" disabled={busy || !enough}>
            <Save size={17} />
            {busy ? "Publicando…" : "Salvar aparência"}
          </button>
          <button
            type="button"
            className="act"
            onClick={() => {
              if (
                confirm(
                  "Retomar a foto de montanhas, cores, animações e textos de aparência originais na prévia?",
                )
              ) {
                modify(defaultTheme);
                setCover("");
                setMobile("");
                note("Padrões restaurados na prévia. Salve para publicar.");
              }
            }}
          >
            Restaurar padrões na prévia
          </button>
          {msg && (
            <div role="status" className="notice">
              {msg}
            </div>
          )}
        </div>
      </form>
    </>
  );
}
