import Link from "next/link";
export default function NotFound() {
  return (
    <main className="center">
      <div className="kicker">404</div>
      <h1>Esta página não foi encontrada.</h1>
      <Link href="/" className="btn primary">
        Voltar ao início
      </Link>
    </main>
  );
}
