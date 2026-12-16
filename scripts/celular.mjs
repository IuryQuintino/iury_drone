import { networkInterfaces } from "node:os";
import { isIPv4, createServer } from "node:net";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { getResponder } from "@homebridge/ciao";
import qr from "qrcode-terminal";

const resolveModule = createRequire(import.meta.url).resolve;

// Escolhe apenas uma interface privada do próprio computador.
export function chooseAddress(interfaces, requested) {
  const choices = [];
  for (const [name, entries] of Object.entries(interfaces)) {
    for (const item of entries ?? []) {
      const ip = item.address;
      if (item.internal || item.family !== "IPv4" || !isIPv4(ip)) continue;
      const [a, b] = ip.split(".").map(Number);
      if (!(
        a === 10 ||
        (a === 192 && b === 168) ||
        (a === 172 && b >= 16 && b <= 31)
      ))
        continue;
      if (requested === ip) return ip;
      if (
        /vpn|virtual|vbox|vmnet|wsl|vethernet|tailscale|docker|utun|wireguard|zerotier|hamachi/i.test(
          name,
        )
      )
        continue;
      choices.push({
        ip,
        priority: /wi[- ]?fi|wireless|wlan|^wl/i.test(name) ? 0 : 1,
      });
    }
  }
  if (requested)
    throw Error(
      "O IP indicado não pertence a uma interface privada ativa deste computador.",
    );
  if (!choices.length)
    throw Error(
      "Conecte o computador ao Wi-Fi de confiança e execute o comando novamente.",
    );
  return choices.sort((a, b) => a.priority - b.priority)[0].ip;
}

function checkPort(port) {
  return new Promise((done, fail) => {
    const probe = createServer();
    probe.once("error", () =>
      fail(
        Error(
          "Porta " +
            port +
            " ocupada. Pare o servidor anterior com Ctrl + C antes de rodar npm run celular.",
        ),
      ),
    );
    probe.listen(port, "127.0.0.1", () => probe.close(() => done()));
  });
}

async function ready(port, aborted) {
  for (let i = 0; i < 100 && !aborted(); i++) {
    try {
      const page = await fetch(
        "http://127.0.0.1:" + port + "/marca/horizontal.webp",
        {
          method: "HEAD",
          redirect: "manual",
          signal: AbortSignal.timeout(1500),
        },
      );
      if (page.ok) return true;
    } catch {
      /* O Next ainda está iniciando. */
    }
    await delay(300);
  }
  return false;
}

export async function runMobile(address, port) {
  if (!Number.isInteger(port) || port < 1024 || port > 65535)
    throw Error("Porta inválida.");
  await checkPort(port);
  const responder = getResponder({ interface: address, disableIpv6: true });
  let child,
    stopping = false;
  async function stop(code = 0) {
    if (stopping) return;
    stopping = true;
    process.exitCode = code;
    if (child && child.exitCode === null && !child.killed)
      child.kill("SIGTERM");
    try {
      await responder.shutdown();
    } catch {
      console.warn("O anúncio local será encerrado com o processo.");
    }
  }
  for (const signal of ["SIGTERM", "SIGINT", "SIGHUP"])
    process.once(signal, () => void stop());
  try {
    const service = responder.createService({
      name: "Iury Quintino - Previa",
      type: "http",
      hostname: "iq-estudio",
      port,
      restrictedAddresses: [address],
      disabledIpv6: true,
      txt: { path: "/portfolio" },
    });
    console.log("Preparando a prévia na rede local…");
    const timer = setTimeout(() => {
      console.error(
        "A rede não respondeu ao anúncio local. Verifique o Wi-Fi e o Bonjour.",
      );
      void stop(1);
    }, 16000);
    try {
      await service.advertise();
    } finally {
      clearTimeout(timer);
    }
    if (stopping) return;
    const host = service.getHostname().replace(/\.$/, "").toLowerCase();
    if (!/^iq-estudio(?:-\d+)?\.local$/.test(host))
      throw Error("Nome local inesperado.");
    service.on("hostname-change", () => {
      console.error("O nome da rede mudou. Execute npm run celular novamente.");
      void stop(1);
    });
    child = spawn(
      process.execPath,
      [resolveModule("next/dist/bin/next"), "dev", "--port", String(port)],
      {
        env: { ...process.env, IQ_MOBILE_HOST: host },
        stdio: "inherit",
      },
    );
    child.once("error", (err) => {
      console.error("Falha ao iniciar o Next.js.", err.message);
      void stop(1);
    });
    child.once("exit", (code) => void stop(code ?? 0));
    const online = await ready(port, () => stopping);
    if (stopping) return;
    if (!online)
      throw Error(
        "O Next.js não respondeu. Confira a mensagem anterior no terminal.",
      );
    const url = "http://" + host + ":" + port + "/portfolio";
    console.log("\nIURY QUINTINO  /  TESTE NO CELULAR");
    console.log("No mesmo Wi-Fi, escaneie o QR Code ou abra no Safari", url);
    qr.generate(url, { small: true }, (code) =>
      console.log("\x1b[97;40m" + code.trimEnd() + "\x1b[0m"),
    );
    console.log(
      "Para o vídeo, use o nome .local acima. O endereço numérico da linha Network pode falhar.",
    );
    console.log("No computador, abra http://localhost:" + port + "/portfolio");
    console.log(
      "Para encerrar o servidor e o anúncio de rede, pressione Ctrl + C.\n",
    );
  } catch (err) {
    if (!stopping) {
      await stop(1);
      throw err;
    }
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const address = chooseAddress(networkInterfaces(), process.argv[2]);
    await runMobile(
      address,
      Number(process.argv[3] || process.env.PORT || 3000),
    );
  } catch (error) {
    console.error("Não foi possível iniciar a prévia.", error.message);
    process.exitCode = 1;
  }
}
