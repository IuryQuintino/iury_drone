"use client";
import { Background } from "./background";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Play, Pause } from "lucide-react";
import { Cover } from "./cover";
import { theme } from "@/lib/theme";
import { type Item, type Settings, ig, wa, videoFormat } from "@/lib/model";
import { Instagram, Whats } from "./icons";
export function Hero({
  s,
  section,
  contact,
  portfolio,
}: {
  s: Settings;
  section: Item;
  contact: boolean;
  portfolio: boolean;
}) {
  const t = theme(s);
  const [play, set] = useState(false);
  const [blocked, block] = useState(false);
  const fallback = useCallback(() => {
    set(false);
    block(true);
  }, []);
  const [visible, show] = useState(false);
  useEffect(() => {
    const el = document.querySelector(".hero")!;
    const obs = new IntersectionObserver(([e]) => show(e.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) set(false);
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  const official = s.slogan === "O extraordinário depende da perspectiva.";
  return (
    <section className="flight" id="inicio">
      <div className="hero">
        <div className="camera">
          <Cover s={s} hero />
        </div>

        {play && visible && s.hero_id && (
          <Background
            id={s.hero_id}
            format={videoFormat(s.hero_youtube)}
            onFail={fallback}
          />
        )}
        <div className="shade" />
        {t.film && (
          <div aria-hidden className="frame-detail">
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
        <div className="wrap herocontent">
          <div className="scene-copy">
            <div className="kicker">{section.title}</div>
            <h1 aria-label={s.slogan}>
              {official ? (
                <>
                  <span className="title-cut">
                    <span>O extraordinário</span>
                  </span>
                  <span className="title-cut">
                    <span>depende da</span>
                  </span>
                  <span className="title-cut">
                    <em>perspectiva.</em>
                  </span>
                </>
              ) : (
                <span className="title-cut">
                  <span>{s.slogan}</span>
                </span>
              )}
            </h1>
            <p>{section.description}</p>
            <div className="hero-actions">
              {portfolio && t.showPortfolio && (
                <Link className="btn primary" href="/portfolio">
                  <Play fill="currentColor" size={16} /> {t.portfolio}
                </Link>
              )}
              {t.showQuote && (
                <Link className="btn glass" href={contact ? "/contato" : wa(s)}>
                  {" "}
                  <Whats /> {t.quote}
                </Link>
              )}
            </div>
          </div>
        </div>
        <div className="wrap hero-bottom">
          <a href="#explorar" className="scroll">
            <span>
              <ArrowDown size={18} />
            </span>{" "}
            {t.scroll}
          </a>
          {s.hero_id && (
            <button
              className="film-btn"
              onClick={() => {
                block(false);
                set(!play);
              }}
            >
              {play ? <Pause size={17} /> : <Play size={17} />}{" "}
              {play
                ? "Exibir capa"
                : blocked
                  ? "Tentar vídeo novamente"
                  : t.videoButton}
            </button>
          )}
          {t.social && (
            <a
              href={ig(s)}
              className="social"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram size={18} />@{s.instagram}
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
