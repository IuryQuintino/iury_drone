import { test } from "node:test";
import assert from "node:assert/strict";
import {
  annotateMedia,
  filterImages,
  unusedOnly,
  sourceTables,
} from "../lib/media";
import { defaults, type Item } from "../lib/model";
const photos: Item[] = ["Foto 10.webp", "Foto 2.jpg", "Água.png"].map(
  (title, index) => ({
    id: "photo" + index,
    title,
    position: index,
    published: false,
  }),
);

test("Biblioteca · protege todos os vínculos de marca, capa, conteúdos e rascunhos", () => {
  const settings = {
    ...defaults().settings,
    cover: "photo0",
    mobile_cover: "photo0",
    share: "photo0",
    logo: "photo0",
    square: "photo0",
    portrait: "photo0",
  };
  const content = Object.fromEntries(
    sourceTables.map((table) => [
      table,
      [
        {
          image: "photo1",
          title: "Álbum",
          published: false,
          archived: table === "projects",
        },
      ],
    ]),
  );
  const list = annotateMedia(photos, settings, content);
  assert.equal(list[0].uses.length, 6);
  assert.equal(list[1].uses.length, 8);
  assert.ok(list[1].uses.includes("Projetos · Álbum (arquivado)"));
  assert.ok(list[1].uses.includes("Fotografias · Álbum (rascunho)"));
  assert.deepEqual(list[2].uses, []);
  assert.deepEqual(
    photos.map((x) => x.uses),
    [undefined, undefined, undefined],
  );
});
test("Biblioteca · busca por arquivo ou vínculo sem acentos e ordena sem alterar os originais", () => {
  const list = annotateMedia(
    photos,
    { ...defaults().settings, cover: "photo0" },
    {},
  );
  assert.deepEqual(filterImages(list, "CAPA", "used", "recent"), [list[0]]);
  assert.deepEqual(filterImages(list, "  agua ", "free", "recent"), [list[2]]);
  assert.deepEqual(filterImages(list, "", "free", "oldest"), [
    list[2],
    list[1],
  ]);
  assert.deepEqual(filterImages(list, "foto", "all", "name"), [
    list[1],
    list[0],
  ]);
  assert.equal(list[0].id, "photo0");
});
test("Biblioteca · uma seleção só inclui imagens verificadas sem uso e sem duplicatas", () => {
  const list = annotateMedia(
    photos,
    { ...defaults().settings, portrait: "photo0" },
    {},
  );
  assert.deepEqual(
    unusedOnly(
      [...list, { ...photos[0], id: "unknown" }],
      ["photo0", "unknown", "photo1", "gone", "photo1"],
    ),
    [list[1]],
  );
});
