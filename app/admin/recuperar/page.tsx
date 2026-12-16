import { requireAdmin } from "@/lib/db";
import { newPassword } from "../auth";
export default async function Password({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  await requireAdmin();
  return (
    <main className="login">
      <form className="panel stack" action={newPassword}>
        <h1>Definir nova senha</h1>
        {(await searchParams).erro && (
          <p role="alert">
            Verifique se as senhas são iguais, atendem à política de segurança e
            diferem da senha atual.
          </p>
        )}
        <label>
          Nova senha (12 ou mais caracteres)
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
        </label>
        <label>
          Confirme a senha
          <input
            type="password"
            name="confirm"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
        </label>
        <button className="btn primary">Salvar e sair</button>
      </form>
    </main>
  );
}
