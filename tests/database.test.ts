import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
test("PostgreSQL local · migrações, RLS, vínculos, publicação e bloqueio de exclusão", async () => {
  const db = new PGlite();
  const owner = randomUUID(),
    outside = randomUUID(),
    image = randomUUID(),
    photo = randomUUID(),
    video = randomUUID(),
    album = randomUUID(),
    project = randomUUID();
  try {
    // Contratos mínimos para os esquemas que Auth e Storage criam no Supabase.
    await db.exec(`create role anon;create role authenticated;create schema auth;create schema storage;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid stable language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(bucket_id text,name text);
 alter table storage.objects enable row level security;
 grant usage on schema public,auth,storage to anon,authenticated;
 grant select,insert,delete,update on storage.objects to anon,authenticated;
 insert into auth.users values('${owner}'),('${outside}');`);
    for (const file of readdirSync("supabase/migrations")
      .filter((f) => f.endsWith(".sql"))
      .sort())
      await db.exec(readFileSync("supabase/migrations/" + file, "utf8"));
    await db.exec(`insert into public.admin_users(id) values ('${owner}')`);
    const role = async (id = "") =>
      db.exec(
        `reset role; set role ${id ? "authenticated" : "anon"};set request.jwt.claim.sub='${id}'`,
      );
    async function count(table: string) {
      return (
        await db.query<{ n: number }>("select count(*)::int as n from " + table)
      ).rows[0].n;
    }
    const rpc = (
      kind: string,
      row: object,
      photos: string[] = [],
      videos: string[] = [],
      albums: string[] = [],
    ) =>
      db.query(
        "select public.iq_save($1,$2::jsonb,$3::uuid[],$4::uuid[],$5::uuid[])",
        [kind, JSON.stringify(row), photos, videos, albums],
      );
    await role();
    assert.equal(await count("services"), 2);
    assert.equal(await count("categories"), 7);
    assert.equal(await count("testimonials"), 0);
    assert.equal(await count("projects"), 0);
    await assert.rejects(db.query("select * from admin_users"));
    await assert.rejects(
      db.query("insert into categories(title) values('bloqueado')"),
    );
    await assert.rejects(db.query("select * from media"));
    await role(outside);
    assert.equal(await count("admin_users"), 0);
    await assert.rejects(
      db.query(`insert into admin_users(id) values ('${outside}')`),
    );
    await assert.rejects(
      db.query("insert into services(title,description) values('a','b')"),
    );
    await assert.rejects(rpc("albums", { id: album, title: "a" }));
    await assert.rejects(
      db.query("insert into storage.objects values('iq-media','a.webp')"),
    );
    await role(owner);
    assert.equal(await count("admin_users"), 1);
    assert.equal(await count("services"), 8);
    await db.exec(`insert into storage.objects values('iq-media','${image}.webp');
 insert into media(id,title,width,height) values('${image}','teste',1200,800);
 insert into videos(id,title,youtube,youtube_id,published) values('${video}','teste','https://youtu.be/abcdefghijk','abcdefghijk',false);
 update services set published=true where illustration=3;
 update site_settings set region='teste';
 `);
    await rpc("albums", { id: album, title: "Álbum local", published: true });
    const f = { id: photo, title: "Imagem de teste", image, published: false };
    await rpc("photos", f, [], [], [album]);
    const p = {
      id: project,
      title: "Projeto de teste",
      slug: "teste",
      description: "local",
      featured: true,
      archived: false,
      published: false,
    };
    await rpc("projects", p, [photo], [video]);
    assert.equal(
      (await db.query<{ width: number }>("select width from photos")).rows[0]
        .width,
      1200,
    );
    assert.equal(await count("album_photos"), 1);
    await assert.rejects(db.query("delete from media"));
    assert.equal(
      (await db.query("delete from storage.objects")).affectedRows,
      0,
    );
    await role();
    for (const t of [
      "projects",
      "photos",
      "videos",
      "project_photos",
      "project_videos",
      "album_photos",
      "storage.objects",
    ])
      assert.equal(await count(t), 0, t);
    assert.equal(await count("services"), 3);
    await role(owner);
    await rpc("projects", { ...p, published: true }, [photo], [video]);
    await role();
    assert.equal(await count("projects"), 1);
    assert.equal(await count("project_videos"), 0);
    await role(owner);
    await db.exec(
      "update videos set published=true; update photos set published=true;",
    );
    await assert.rejects(
      rpc("projects", { ...p, slug: "outro" }, [randomUUID()]),
    );
    await role();
    for (const t of [
      "projects",
      "photos",
      "videos",
      "project_photos",
      "project_videos",
      "album_photos",
      "storage.objects",
    ])
      assert.equal(await count(t), 1, t);
    assert.equal(
      (await db.query<{ slug: string }>("select slug from projects")).rows[0]
        .slug,
      "teste",
    );
    await role(outside);
    assert.equal(
      (await db.query("update projects set published=false")).affectedRows,
      0,
    );
    await role(owner);
    await rpc("projects", { ...p, archived: true });
    await db.exec(
      "update photos set published=false; update videos set published=false;",
    );
    await role();
    assert.equal(await count("projects"), 0);
    assert.equal(await count("storage.objects"), 0);
    await role(owner);
    await db.query("update site_sections set image=$1 where code='portfolio'", [
      image,
    ]);
    await db.query("update site_settings set appearance=$1::jsonb", [
      JSON.stringify({ motion: "suave" }),
    ]);
    await role();
    assert.equal(await count("storage.objects"), 1);
    await role(outside);
    assert.equal(
      (await db.query("update site_settings set appearance='{}'::jsonb"))
        .affectedRows,
      0,
    );
    await role(owner);
    await db.exec(
      "update site_sections set published=false where code='portfolio'",
    );
    await role();
    assert.equal(await count("storage.objects"), 0);
    await role(owner);
    await db.query("update site_settings set mobile_cover=$1", [image]);
    await role();
    assert.equal(await count("storage.objects"), 1);
    await role(owner);
    await db.exec(
      "update site_settings set mobile_cover=null;update site_sections set image=null",
    );
    await db.exec(
      "delete from photos; delete from media; delete from storage.objects;",
    );
    assert.equal(await count("storage.objects"), 0);
    assert.equal(await count("album_photos"), 0);
  } finally {
    await db.close();
  }
});
