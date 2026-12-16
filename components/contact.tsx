"use client";
import { type Settings, wa, dateBR, ig } from "@/lib/model";
import { theme } from "@/lib/theme";
import { Whats, Instagram } from "./icons";
import { ArrowUpRight, MapPin } from "lucide-react";
export function Contact({
  label,
  s,
  services,
  title,
  body,
}: {
  s: Settings;
  label?: string;
  services: string[];
  title: string;
  body?: string;
}) {
  const t = theme(s);
  return (
    <div className="split contact">
      <div>
        <div className="kicker">{label || "Contato"}</div>
        <h2>{title}</h2>
        <p>{body}</p>
        <div className="channels">
          <a href={wa(s)}>
            <Whats /> +
            {s.whatsapp.replace(/^(55)(\d\d)(\d{5})(\d{4})$/, "$1 ($2) $3-$4")}
          </a>
          <a href={ig(s)}>
            <Instagram /> @{s.instagram}
          </a>
          {s.email && <a href={"mailto:" + s.email}>{s.email}</a>}
          {s.region && (
            <span>
              <MapPin size={18} />
              {s.region}
            </span>
          )}
        </div>
      </div>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const get = (k: string) => String(data.get(k) || "").trim();
          const message = [
            t.greeting,
            "",
            "Nome: " + get("nome"),
            "WhatsApp: " + get("telefone"),
            "Serviço: " + get("tipo"),
            "Localização: " + get("local"),
            ...(get("data") ? ["Data prevista: " + dateBR(get("data"))] : []),
            "Descrição do projeto: " + get("descricao"),
          ].join("\n");
          window.location.assign(wa(s, message));
        }}
      >
        <label>
          Nome
          <input
            name="nome"
            required
            autoComplete="name"
            minLength={2}
            maxLength={90}
            pattern=".*\S.*"
            placeholder="Seu nome"
          />
        </label>
        <label>
          WhatsApp
          <input
            type="tel"
            name="telefone"
            autoComplete="tel"
            required
            maxLength={22}
            placeholder="(00) 00000-0000"
            onChange={(e) => {
              const n = e.target.value.replace(/\D/g, "");
              e.target.setCustomValidity(
                n.length < 10 ||
                  n.length > 15 ||
                  /[^+()\s\d.-]/.test(e.target.value)
                  ? "Informe o número com DDD."
                  : "",
              );
            }}
          />
        </label>
        <label className="full">
          Tipo de serviço
          <select name="tipo" required defaultValue="">
            <option value="" disabled>
              Selecione um serviço
            </option>
            {services.map((t, i) => (
              <option key={i}>{t}</option>
            ))}
            <option>Outro projeto</option>
          </select>
        </label>
        <label>
          Cidade ou localização
          <input
            name="local"
            required
            maxLength={120}
            pattern=".*\S.*"
            placeholder="Cidade, estado"
          />
        </label>
        <label>
          Data prevista (opcional)
          <input type="date" name="data" />
        </label>
        <label className="full">
          Descrição do projeto
          <textarea
            name="descricao"
            required
            maxLength={1200}
            rows={4}
            placeholder="O que você gostaria de registrar?"
            onChange={(e) =>
              e.target.setCustomValidity(
                e.target.value.trim() ? "" : "Descreva seu projeto.",
              )
            }
          />
        </label>
        <button className="btn primary full">
          <Whats /> {t.headerQuote} <ArrowUpRight size={18} />
        </button>
        <small className="full">{t.contactNotice}</small>
      </form>
    </div>
  );
}
