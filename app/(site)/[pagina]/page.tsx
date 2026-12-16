import { notFound } from "next/navigation";
import { site, type catalog } from "@/lib/db";
import { section, wa, ig } from "@/lib/model";
import { seo } from "@/lib/seo";
import { Section, labels } from "@/components/sections";
type Props = { params: Promise<{ pagina: string }> };
const options: Record<string, readonly (typeof catalog)[number][]> = {
  portfolio: ["projects", "videos", "categories"],
  galeria: ["photos", "albums", "album_photos", "categories"],
  servicos: ["services"],
  sobre: ["equipment"],
  contato: ["services"],
  privacidade: [],
};
export async function generateMetadata({ params }: Props) {
  const { pagina } = await params;
  if (!Object.hasOwn(options, pagina)) return {};
  const d = await site([]);
  return seo(
    d.settings,
    "/" + pagina,
    labels[pagina],
    pagina === "privacidade"
      ? "Como tratamos os dados no site, no WhatsApp e nas mídias incorporadas."
      : section(d, pagina)?.description || section(d, pagina)?.title,
  );
}
export default async function Page({ params }: Props) {
  const { pagina: k } = await params;
  if (!Object.hasOwn(options, k)) notFound();
  const d = await site(options[k]),
    s = d.settings;
  if (k === "privacidade" && s.appearance?.privacy)
    return (
      <article className="privacy wrap">
        <div className="kicker">{s.brand}</div>
        <h1>Política de Privacidade</h1>
        <p>{s.appearance.privacy}</p>
      </article>
    );
  if (k === "privacidade")
    return (
      <article className="privacy wrap">
        <div className="kicker">{s.brand}</div>
        <h1>Política de Privacidade</h1>
        <h2>Orçamentos e atendimento</h2>
        <p>
          O formulário monta sua mensagem no próprio dispositivo. Ao solicitar o
          orçamento, os dados preenchidos são incluídos no endereço que abre o
          WhatsApp. Eles podem constar no histórico do navegador e são
          transmitidos à Meta ao abrir o link. Você escolhe se envia a mensagem
          a Iury Quintino. O site não grava o formulário no banco de dados.
        </p>
        <p>
          Os dados enviados a Iury são usados para responder à solicitação,
          avaliar a disponibilidade e preparar uma proposta a seu pedido. Evite
          incluir dados sensíveis. As conversas são mantidas pelo tempo
          necessário para o atendimento e para o cumprimento de obrigações
          legais ou exercício de direitos.
        </p>
        <h2>Navegação, mídia e provedores</h2>
        <p>
          A Vercel e o Supabase processam requisições técnicas, como IP, horário
          e navegador, para entregar o site, proteger os serviços e identificar
          falhas. Provedores podem tratar dados no exterior. O site não instala
          pixels de publicidade nem ferramentas de análise de audiência.
        </p>
        <p>
          Miniaturas automáticas podem ser carregadas dos servidores do YouTube.
          O player em modo de privacidade aprimorada é carregado após sua
          interação. O YouTube pode receber informações técnicas e usar
          armazenamento local ao reproduzir vídeos. Links para{" "}
          <a href={ig(s)}>Instagram</a> e WhatsApp levam a serviços com
          políticas próprias. Consulte as políticas do{" "}
          <a href="https://policies.google.com/privacy?hl=pt-BR">Google</a> e do{" "}
          <a href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp</a>.
        </p>
        <h2>Cookies e área administrativa</h2>
        <p>
          A autenticação usa cookies necessários para manter a sessão de
          administradores e recuperar o acesso. Os dados de acesso e o conteúdo
          editorial são processados pelo Supabase.
        </p>
        <h2>Seus direitos e contato</h2>
        <p>
          Para pedir confirmação, acesso, correção, informações sobre
          compartilhamento, oposição ou exclusão nos casos cabíveis, fale com
          Iury Quintino pelo{" "}
          <a
            href={wa(
              s,
              "Olá, Iury. Gostaria de falar sobre a privacidade dos meus dados.",
            )}
          >
            WhatsApp
          </a>
          {s.email && (
            <>
              {" "}
              ou pelo e-mail <a href={"mailto:" + s.email}>{s.email}</a>
            </>
          )}
          . Podemos solicitar informações para confirmar sua identidade.
        </p>
      </article>
    );
  return (
    <div className="subpage">
      <h1 className="sr-only">{labels[k]}</h1>
      {section(d, k) ? (
        <Section k={k} site={d} />
      ) : (
        <div className="wrap band">
          <h2>{labels[k]}</h2>
          <a className="text-link" href={wa(s)}>
            Consulte a disponibilidade pelo WhatsApp
          </a>
        </div>
      )}
      {k === "sobre" && (
        <>
          <Section k="equipamentos" site={d} />
          <Section k="diferenciais" site={d} />
        </>
      )}
    </div>
  );
}
