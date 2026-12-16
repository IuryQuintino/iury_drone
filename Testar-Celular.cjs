// Iury Quintino · teste local do portfólio com o Next.js já rodando
// Na pasta do projeto: node Testar-Celular.cjs [porta] [IPv4 da rede local]
// O teste não inicia servidores, não lê arquivos .env nem altera o banco.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const net = require("node:net");
const crypto = require("node:crypto");
const port = Number(process.argv[2] || 3000);
const forced = process.argv[3];
const dir = path.resolve("public");
const fileName = "iq-" + crypto.randomBytes(5).toString("hex") + ".html";
const file = path.join(dir, fileName);

function privateIp(ip) {
  if (!net.isIPv4(ip)) return false;
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31)
  );
}
function hosts() {
  if (forced) {
    if (!privateIp(forced))
      throw Error("Indique o IPv4 privado da sua rede Wi-Fi.");
    return [forced];
  }
  const list = [];
  let interfaces;
  try {
    interfaces = os.networkInterfaces();
  } catch {
    interfaces = {};
  }
  for (const [name, entries] of Object.entries(interfaces)) {
    for (const i of entries || []) {
      if (i.internal || !privateIp(i.address)) continue;
      const priority = /wi[- ]?fi|wireless|wlan/i.test(name)
        ? 0
        : /virtual|vEthernet|vbox|vpn|docker|wsl|tailscale|utun|vmnet/i.test(
              name,
            )
          ? 3
          : 1;
      list.push({ priority, ip: i.address });
    }
  }
  return [
    ...new Set(list.sort((a, b) => a.priority - b.priority).map((x) => x.ip)),
  ];
}
function qrFor(url) {
  // Várias distribuições do Node trazem este gerador junto com o npm.
  // Quando indisponível, o endereço continua acessível por digitação.
  const bin = path.dirname(process.execPath);
  for (const prefix of [
    path.join(bin, "node_modules"),
    path.join(bin, "../lib/node_modules"),
  ]) {
    try {
      const qr = require(path.join(prefix, "npm/node_modules/qrcode-terminal"));
      let text;
      qr.generate(url, { small: true }, (output) => {
        text = output;
      });
      if (text) return text;
    } catch {}
  }
  return "";
}
function html() {
  return `<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>Teste do player · Iury Quintino</title>
<style>
:root{color-scheme:dark;font-family:system-ui,sans-serif;background:#06111d;color:#f5f7fa}
*{box-sizing:border-box}
body{margin:auto;max-width:590px;padding:24px 16px 48px}
header{display:flex;justify-content:space-between;align-items:center;gap:10px;padding-bottom:16px;border-bottom:1px solid #284153}
header strong{font-size:14px}header b{color:#21e2d9;margin-right:5px}
header span,.eyebrow{color:#3ee7df;font-size:11px;font-weight:700;letter-spacing:.11em;text-transform:uppercase}
h1{font-size:clamp(24px,6.4vw,34px);letter-spacing:-.04em;line-height:1.12;margin:24px 0 12px}
p{color:#b7c8d6;font-size:14px;line-height:1.5;margin:8px 0 16px}
a,button{font:inherit;display:flex;justify-content:center;align-items:center;font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;border-radius:12px;min-height:47px;padding:10px 18px}
a{background:#18ded6;color:#041824}button{background:#112b3b;color:#91fff8;border:1px solid #2a6671;width:100%;margin-bottom:10px}
:focus-visible{outline:3px solid white;outline-offset:3px}
section{margin:22px 0 18px}
small,output{display:block;color:#9ebace;font-size:13px;line-height:1.5}
output{padding:12px 0 4px;font-variant-numeric:tabular-nums}
iframe{display:block;margin:0 auto;border:0;width:min(100%,360px);height:auto;aspect-ratio:9/16;background:black}
[hidden]{display:none}
footer{padding-top:16px;margin-top:22px;border-top:1px solid #284153}
</style></head>
<body><header><strong><b>IQ</b> Estúdio</strong><span>Teste local</span></header>
<h1>O vídeo ocupa o quadro inteiro?</h1>
<output id="view"></output>
<section><span class="eyebrow">01 · No site</span>
<p>Abra o vídeo da cachoeira no portfólio. Depois, feche o vídeo e volte a esta página pelo navegador.</p>
<a href="/portfolio">Abrir meu portfólio ↗</a></section>
<section><span class="eyebrow">02 · Player isolado</span>
<p>Compare o mesmo Short sem o menu, a janela de vídeo ou os efeitos do site. O YouTube só é carregado ao tocar no botão.</p>
<button id="show" type="button">Testar o mesmo Short</button>
<div id="screen"></div>
<output id="size" aria-live="polite"></output>
</section>
<footer><small>Se o vídeo aparecer pequeno nas duas telas, compare com outro navegador ou com o celular. Se acontecer só no portfólio, informe qual foi a diferença. As medidas indicam o tamanho externo do player.</small></footer>
<script>
const button=document.getElementById("show");
const stage=document.getElementById("screen");
let player=null;
function measure(){
 document.getElementById("view").textContent="Tela · "+innerWidth+" × "+innerHeight+" px   /   DPR "+Number(devicePixelRatio.toFixed(2));
 document.getElementById("size").textContent=player?"Quadro · "+player.clientWidth+" × "+player.clientHeight+" px":"";
}
button.addEventListener("click",()=>{
 if(player){player.remove();player=null;button.textContent="Testar o mesmo Short";measure();return}
 player=document.createElement("iframe");
 player.title="Vídeo vertical de Iury Quintino";
 player.width="360";player.height="640";
 player.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";
 player.allowFullscreen=true;
 player.src="https://www.youtube-nocookie.com/embed/skfZ1fgn5Ss?playsinline=1&rel=0&autoplay=1";
 stage.append(player);
 button.textContent="Fechar player isolado";
 measure();
 stage.scrollIntoView({block:"center"})
});
addEventListener("resize",measure);measure();
</script></body></html>`;
}

async function main() {
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw Error("Confira a porta do Next.js.");
  if (
    !fs.existsSync("package.json") ||
    !fs.existsSync(path.join(dir, "marca", "horizontal.webp"))
  )
    throw Error(
      "Abra o terminal na raiz do site de Iury, onde fica package.json.",
    );
  const addresses = hosts();
  if (!addresses.length)
    throw Error(
      "Não encontrei uma rede privada. Confira o endereço Network exibido pelo Next.js. Exemplo de uso com o IP do seu PC: node Testar-Celular.cjs 3000 192.168.1.20",
    );
  const local = "http://127.0.0.1:" + port;
  async function available(part) {
    try {
      const r = await fetch(local + part, {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(12000),
      });
      return r.ok;
    } catch {
      return false;
    }
  }
  const root = "http://" + addresses[0] + ":" + port;
  if (!(await available("/marca/horizontal.webp")))
    throw Error(
      "Inicie o servidor com npm run dev em outro terminal. Se o site usa outra porta, informe o número depois do nome do script.",
    );
  const text = html();
  fs.writeFileSync(file, text, { encoding: "utf8", flag: "wx" });
  function clean() {
    try {
      if (fs.readFileSync(file, "utf8") === text) fs.unlinkSync(file);
    } catch (e) {
      if (e.code !== "ENOENT") console.log("Remova o arquivo temporário", file);
    }
  }
  process.on("exit", clean);
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
    process.on(signal, () => process.exit(0));
  const created = await available("/" + fileName);
  const suffix = created ? "/" + fileName : "/portfolio";
  const link = root + suffix;
  const code = qrFor(link);
  console.log("\nIURY QUINTINO  /  TESTE MÓVEL");
  console.log("Conecte o celular e o PC ao mesmo Wi-Fi de confiança.");
  console.log("No celular, abra", link);
  if (code) console.log("\n\x1b[97;40m" + code.trimEnd() + "\x1b[0m\n");
  if (addresses.length > 1)
    console.log(
      "Outros endereços deste computador\n" +
        addresses
          .slice(1)
          .map((ip) => "http://" + ip + ":" + port + suffix)
          .join("\n"),
    );
  if (created) {
    console.log(
      "Para comparar no Chrome do PC, abra http://localhost:" + port + suffix,
    );
    console.log(
      "Pressione Ctrl + C neste terminal ao terminar. Isso remove a página temporária public/" +
        fileName +
        ".",
    );
    console.log(
      "O teste encerra automaticamente após 30 minutos. Não publique o arquivo temporário.",
    );
    setTimeout(() => process.exit(0), 30 * 60 * 1000);
  } else
    console.log(
      "O servidor não disponibilizou a página de comparação. O link acima abre diretamente o portfólio.",
    );
}
main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
