import Link from "next/link";
import { redirect } from "next/navigation";
import { admin, configured } from "@/lib/db";
import { login, resetEmail } from "../auth";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; aviso?: string; recuperar?: string }>;
}) {
  if (await admin()) redirect("/admin");
  const { erro, aviso, recuperar } = await searchParams;
  return (
    <main className="login">
      <form className="panel stack" action={recuperar ? resetEmail : login}>
        <img
          alt="Iury Quintino"
          width={88}
          height={88}
          src="/marca/quadrada.webp"
        />
        <h1>{recuperar ? "Recuperar senha" : "Área administrativa"}</h1>
        {!configured ? (
          <p role="status">
            Para entrar, configure a URL e a chave publicável do Supabase
            conforme o README do projeto.
          </p>
        ) : (
          <>
            {erro && (
              <p className="bad" role="alert">
                {erro === "link"
                  ? "Link inválido ou expirado. Solicite outro no mesmo navegador."
                  : "Confira as credenciais e a autorização de acesso."}
              </p>
            )}
            {aviso && (
              <p role="status">
                {aviso === "enviado"
                  ? "Se o endereço for válido, você receberá um link. Abra-o neste navegador."
                  : "Senha atualizada. Entre novamente."}
              </p>
            )}
            <label>
              E-mail
              <input
                name="email"
                type="email"
                autoComplete="username"
                maxLength={254}
                required
              />
            </label>
            {!recuperar && (
              <label>
                Senha
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  maxLength={256}
                  required
                />
              </label>
            )}
            <button className="btn primary">
              {recuperar ? "Enviar link" : "Entrar"}
            </button>
            <Link
              href={recuperar ? "/admin/login" : "/admin/login?recuperar=1"}
            >
              {recuperar ? "Voltar ao login" : "Esqueci minha senha"}
            </Link>
          </>
        )}
        <Link href="/">Voltar ao site</Link>
      </form>
    </main>
  );
}
