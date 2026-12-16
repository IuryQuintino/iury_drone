"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="center">
      <h1>Não foi possível carregar esta página.</h1>
      <button className="btn primary" onClick={reset}>
        Tentar novamente
      </button>
      <Link href="/">Voltar ao início</Link>
    </main>
  );
}
