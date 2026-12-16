"use client";
import { useState } from "react";
import { type Settings, mediaUrl } from "@/lib/model";
import { backgroundUrl } from "@/lib/theme";
export function Cover({
  s,
  admin = false,
  phone = false,
  hero = false,
}: {
  s: Settings;
  admin?: boolean;
  phone?: boolean;
  hero?: boolean;
}) {
  const [failed, fail] = useState(false);
  const main = backgroundUrl(s, admin);
  const mobile = s.mobile_cover
    ? mediaUrl(s.mobile_cover, admin ? 480 : 1280, admin)
    : null;
  return (
    <picture className="scene-photo">
      {!failed && !admin && mobile && (
        <source media="(max-width:700px)" srcSet={mobile} />
      )}
      {!failed && !admin && main === "/montanhas.webp" && (
        <source
          type="image/avif"
          srcSet="/montanhas-1280.avif 1280w, /montanhas.avif 2048w"
          sizes="100vw"
        />
      )}
      <img
        src={failed ? "/montanhas.webp" : phone && mobile ? mobile : main}
        fetchPriority={hero ? "high" : "auto"}
        loading={hero ? "eager" : "lazy"}
        className="hero-bg"
        alt=""
        onError={() => fail(true)}
      />
    </picture>
  );
}
