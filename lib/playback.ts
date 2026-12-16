export function isNumericHost(host: string) {
  return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith("[");
}
export function mobileName(value?: string) {
  return value && /^iq-estudio(?:-\d+)?\.local$/.test(value)
    ? value
    : undefined;
}
export function embedSrc(id: string, origin: string, auto: boolean) {
  if (!/^[\w-]{11}$/.test(id)) throw Error("Identificador de vídeo inválido.");
  const source = new URL(origin);
  if (!["http:", "https:"].includes(source.protocol))
    throw Error("Origem inválida.");
  const url = new URL("https://www.youtube-nocookie.com/embed/" + id);
  url.search = new URLSearchParams({
    playsinline: "1",
    rel: "0",
    autoplay: auto ? "1" : "0",
    enablejsapi: "1",
    origin: source.origin,
  }).toString();
  return url.href;
}
export function errorMessage(code: number) {
  if (code === 153) return "O YouTube não recebeu a identificação do site.";
  if (code === 101 || code === 150)
    return "O YouTube não autorizou a reprodução incorporada deste vídeo.";
  if (code === 100)
    return "O YouTube não encontrou o vídeo ou ele está privado.";
  if (code === 5)
    return "O player de vídeo encontrou uma falha neste navegador.";
  if (code === 2) return "O YouTube não reconheceu os dados do vídeo.";
  return "O YouTube não conseguiu reproduzir este vídeo aqui.";
}
