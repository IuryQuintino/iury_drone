import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults, slugify, wa, youtube } from "../lib/model";
import { validate } from "../lib/validation";
import { modules } from "../lib/modules";
test("YouTube · formatos tradicionais, curtos, Shorts e rejeição de HTML e domínios falsos", () => {
  const id = "abC_def-123";
  for (const link of [
    "https://www.youtube.com/watch?v=" + id + "&t=20",
    "https://youtu.be/" + id + "?si=xyz",
    "https://youtube.com/shorts/" + id,
    "https://m.youtube.com/watch?v=" + id,
    "https://www.youtube.com/embed/" + id,
  ])
    assert.equal(youtube(link), id);
  for (const bad of [
    '<iframe src="https://youtu.be/' + id + '">',
    "https://youtu.be/" + id + "/more",
    "https://youtube.com.example.org/watch?v=" + id,
    "https://youtube.com@evil.test/watch?v=" + id,
    "javascript:alert(1)",
    "https://youtube.com/watch?v=123",
    "https://www.youtube.com/watch?v=" + id + "x",
  ])
    assert.equal(youtube(bad), null);
  const { out } = validate(modules.videos, {
    title: "Teste",
    position: 0,
    youtube: "https://youtu.be/" + id,
    role: "admin",
  });
  assert.equal(out.youtube_id, id);
  assert.ok(!("role" in out));
});
test("Dados iniciais, slug e orçamento", () => {
  const d = defaults();
  assert.equal(
    d.projects.length +
      d.photos.length +
      d.videos.length +
      d.testimonials.length,
    0,
  );
  assert.equal(d.services.length, 2);
  const message = "Nome: José & Ana\nCidade: Vitória";
  const link = new URL(wa(d.settings, message));
  assert.equal(link.pathname, "/5528999050461");
  assert.equal(link.searchParams.get("text"), message);
  assert.equal(
    slugify(" Cachoeiras do Espírito Santo! "),
    "cachoeiras-do-espirito-santo",
  );
});
test("Rejeita campos inválidos e retira projetos arquivados do ar", () => {
  assert.throws(() =>
    validate(modules.servicos, {
      position: 0,
      title: "<script>",
      description: "x",
    }),
  );
  assert.throws(() =>
    validate(modules.depoimentos, {
      title: "Teste",
      description: "x",
      position: 0,
      rating: 6,
    }),
  );
  assert.throws(() =>
    validate(modules["redes-sociais"], {
      title: "teste",
      link: "https://exemplo.org/p/abc",
      position: 0,
    }),
  );
  const { out } = validate(modules.projetos, {
    title: "Teste",
    description: "a",
    slug: "teste",
    position: 0,
    archived: true,
    published: true,
  });
  assert.equal(out.published, false);
});
import { appearanceSchema, safeTheme } from "../lib/theme-schema";
import { defaultTheme } from "../lib/theme";
test("Validação de cores, textos, enquadramento e controles de movimento", () => {
  assert.equal(appearanceSchema.safeParse(defaultTheme).success, true);
  for (const invalid of [
    { strength: 99 },
    { accent: "url(abc)" },
    { privacy: "<iframe>" },
    { motion: "javascript" },
    { foreground: "#040D17" },
  ]) {
    assert.equal(
      appearanceSchema.safeParse({ ...defaultTheme, ...invalid }).success,
      false,
    );
  }
  assert.deepEqual(safeTheme({}), defaultTheme);
  assert.equal(safeTheme({ motion: "nenhuma" }).motion, "nenhuma");
});

import { videoMeta, videoFormat, instagramReel } from "../lib/model";
test("Shorts persistem no modo automático, sem depender dos parâmetros de compartilhamento", () => {
  const id = "abC_def-123";
  const link = "https://youtube.com/shorts/" + id + "?feature=share";
  for (const url of [
    link,
    "https://m.youtube.com/shorts/" + id + "/",
    "https://www.youtube.com/shorts/" + id + "?si=456",
  ]) {
    const { out } = validate(modules.videos, {
      title: "Teste",
      position: 0,
      youtube: url,
    });
    assert.equal(out.youtube, "https://www.youtube.com/shorts/" + id);
    assert.equal(out.youtube_id, id);
    assert.equal(videoFormat(String(out.youtube)), "portrait");
  }
  assert.equal(videoFormat("https://youtu.be/" + id), "landscape");
  assert.equal(
    videoFormat("https://www.youtube.com/watch?v=" + id + "&next=/shorts/"),
    "landscape",
  );
  assert.equal(videoMeta("https://invalid.example/shorts/" + id), null);
});
test("Escolha manual e retorno a Automático após salvar", () => {
  const id = "abC_def-123";
  for (const link of [
    "https://www.youtube.com/watch?v=" + id,
    "https://youtube.com/shorts/" + id,
  ]) {
    for (const choice of ["landscape", "portrait", "square"]) {
      const { out } = validate(modules.videos, {
        title: "Teste",
        position: 0,
        youtube: link,
        youtube_format: choice,
      });
      const meta = videoMeta(String(out.youtube))!;
      assert.equal(meta.format, choice);
      assert.equal(meta.id, id);
      assert.ok(!meta.canonical.includes("#"));
      assert.equal(videoMeta(meta.stored, "auto")?.format, videoFormat(link));
    }
  }
  assert.throws(() =>
    validate(modules.videos, {
      title: "Teste",
      position: 0,
      youtube: "https://youtu.be/" + id,
      youtube_format: "999:1",
    }),
  );
  assert.equal(instagramReel("https://www.instagram.com/reel/abc/"), true);
  assert.equal(instagramReel("https://www.instagram.com/p/abc/"), false);
});
