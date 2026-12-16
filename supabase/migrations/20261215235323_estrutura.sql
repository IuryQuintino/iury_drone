-- Somente uma instalação nova. A conta do administrador é criada separadamente.
begin;
create schema if not exists iq_private;
revoke all on schema iq_private from public;
grant usage on schema iq_private to anon, authenticated;
create table public.admin_users(
 id uuid primary key references auth.users on delete cascade,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from public, anon, authenticated;
grant select on public.admin_users to authenticated;
create policy self_admin on public.admin_users for select to authenticated using (id=(select auth.uid()));
create function iq_private.admin() returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.admin_users where id=(select auth.uid()));
$$;
revoke all on function iq_private.admin() from public,anon;
grant execute on function iq_private.admin() to authenticated;
create function iq_private.touch() returns trigger language plpgsql set search_path='' as $$
 begin new.updated_at=now(); return new; end;
$$;

create table public.media(
 id uuid primary key default gen_random_uuid(), title text not null, width int not null check(width>0), height int not null check(height>0)
);
create table public.site_settings(
 id uuid primary key default gen_random_uuid(), singleton boolean unique not null default true check(singleton),
 brand text not null, slogan text not null, whatsapp text not null check(whatsapp ~ '^[1-9][0-9]{9,14}$'),
 instagram text not null check(instagram ~ '^[A-Za-z0-9._]{1,30}$'), email text, region text, footer text,
 seo_title text not null, seo_description text not null,
 hero_youtube text, hero_id text check(hero_id ~ '^[A-Za-z0-9_-]{11}$'),
 logo uuid references public.media, square uuid references public.media, portrait uuid references public.media,
 cover uuid references public.media, share uuid references public.media
);
create table public.site_sections(id uuid primary key default gen_random_uuid(), code text unique not null, title text not null, description text);
create table public.categories(id uuid primary key default gen_random_uuid(), title text not null unique);
create table public.services(id uuid primary key default gen_random_uuid(), title text not null, description text not null, image uuid references public.media, illustration int check(illustration between 1 and 8));
create table public.equipment(id uuid primary key default gen_random_uuid(), title text not null, description text not null, features text, image uuid references public.media, illustration int check(illustration=9));
create table public.testimonials(id uuid primary key default gen_random_uuid(), title text not null, company text, description text not null, rating smallint check(rating between 1 and 5), image uuid references public.media);
create table public.social_posts(id uuid primary key default gen_random_uuid(), title text not null, link text not null check(link ~ '^https://(www\.)?instagram\.com/(p|reel|tv)/[A-Za-z0-9_-]+/?$'), image uuid not null references public.media);
create table public.projects(
 id uuid primary key default gen_random_uuid(), title text not null, description text not null,
 slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), location text, details text, image uuid references public.media,
 category_id uuid references public.categories on delete restrict, featured boolean not null default false, archived boolean not null default false
);
create table public.videos(
 id uuid primary key default gen_random_uuid(), title text not null, description text, location text, date date, image uuid references public.media,
 youtube text not null, youtube_id text not null check(youtube_id ~ '^[a-zA-Z0-9_-]{11}$'), category_id uuid references public.categories on delete restrict, featured boolean not null default false
);
create table public.photos(
 id uuid primary key default gen_random_uuid(), title text not null check(length(trim(title))>0), caption text, location text, image uuid not null references public.media, category_id uuid references public.categories on delete restrict
);
create table public.albums(id uuid primary key default gen_random_uuid(),title text not null, description text);
create table public.project_photos(
 project_id uuid references public.projects on delete cascade,photo_id uuid references public.photos on delete cascade,
 position integer not null,primary key(project_id,photo_id));
create table public.project_videos(
 project_id uuid references public.projects on delete cascade,video_id uuid references public.videos on delete cascade,
 position integer not null,primary key(project_id,video_id));
create table public.album_photos(
 album_id uuid references public.albums on delete cascade,photo_id uuid references public.photos on delete cascade,
 position integer not null,primary key(album_id,photo_id));
do $$
declare tbl text;
begin
 foreach tbl in array array['media','site_settings','site_sections','categories','services','equipment','testimonials','social_posts','projects','videos','photos','albums','project_photos','project_videos','album_photos'] loop
  execute format('alter table public.%I add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now(), enable row level security',tbl);
  execute format('create trigger touch before update on public.%I for each row execute function iq_private.touch()',tbl);
  execute format('revoke all on public.%I from public,anon,authenticated',tbl);
  execute format('grant select on public.%I to authenticated',tbl);
  if tbl <> 'media' then execute format('grant select on public.%I to anon',tbl); end if;
  if tbl in ('site_settings','site_sections') then
   execute format('grant update on public.%I to authenticated',tbl);
  else
   execute format('grant insert,update,delete on public.%I to authenticated',tbl);
  end if;
  execute format('create policy manage on public.%I for all to authenticated using ((select iq_private.admin())) with check ((select iq_private.admin()))',tbl);
  if tbl in ('site_sections','categories','services','equipment','testimonials','social_posts','projects','videos','photos','albums') then
   execute format('alter table public.%I add column position integer not null default 0 check(position>=0), add column published boolean not null default false',tbl);
   execute format('create index on public.%I (published,position,id)',tbl);
   execute format('create policy visible on public.%I for select to anon,authenticated using (published)',tbl);
  end if;
 end loop;
end $$;
alter table public.projects add constraint archive_hidden check(not(archived and published));
create index on public.project_photos(photo_id);
create index on public.project_videos(video_id);
create index on public.album_photos(photo_id);
create index on public.photos(category_id);
create index on public.projects(category_id);
create index on public.videos(category_id);
create index on public.photos(image);
create index on public.projects(image);
create index on public.videos(image);
create policy settings_read on public.site_settings for select to anon,authenticated using(true);
create policy visible on public.project_photos for select to anon,authenticated using(
 exists(select 1 from public.projects p where p.id=project_id and published) and exists(select 1 from public.photos f where f.id=photo_id and published));
create policy visible on public.project_videos for select to anon,authenticated using(
 exists(select 1 from public.projects p where p.id=project_id and published) and exists(select 1 from public.videos v where v.id=video_id and published));
create policy visible on public.album_photos for select to anon,authenticated using(
 exists(select 1 from public.albums a where a.id=album_id and published) and exists(select 1 from public.photos f where f.id=photo_id and published));

-- O Storage só libera imagens com pelo menos uma referência pública.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('iq-media','iq-media',false,4194304,array['image/webp']);
create function iq_private.visible_image(filename text) returns boolean language sql stable security invoker set search_path='' as $$
 select exists(
 select 1 from public.site_settings where filename in (logo::text||'.webp',square::text||'.webp',cover::text||'.webp',portrait::text||'.webp',share::text||'.webp')
 union all select 1 from public.photos where published and filename=image::text||'.webp'
 union all select 1 from public.projects where published and filename=image::text||'.webp'
 union all select 1 from public.videos where published and filename=image::text||'.webp'
 union all select 1 from public.services where published and filename=image::text||'.webp'
 union all select 1 from public.social_posts where published and filename=image::text||'.webp'
 union all select 1 from public.equipment where published and filename=image::text||'.webp'
 union all select 1 from public.testimonials where published and filename=image::text||'.webp');
$$;
revoke all on function iq_private.visible_image(text) from public;
grant execute on function iq_private.visible_image(text) to anon,authenticated;
create policy iq_public on storage.objects for select to anon,authenticated using(bucket_id='iq-media' and iq_private.visible_image(name));
create policy iq_admin on storage.objects for select to authenticated using(bucket_id='iq-media' and (select iq_private.admin()));
create policy iq_upload on storage.objects for insert to authenticated with check(bucket_id='iq-media' and (select iq_private.admin()) and name ~ '^[0-9a-f-]{36}\.webp$');
create policy iq_remove on storage.objects for delete to authenticated using(bucket_id='iq-media' and (select iq_private.admin()) and not exists(select 1 from public.media m where m.id::text||'.webp'=name));

-- A substituição das associações e a gravação do registro são atômicas.
create function public.iq_save(kind text, payload jsonb, photos_list uuid[], videos_list uuid[], albums_list uuid[]) returns uuid
language plpgsql security invoker set search_path='' as $$
declare
 item uuid:=coalesce((payload->>'id')::uuid,gen_random_uuid());
 ord int:=coalesce((payload->>'position')::int,0);
 pub boolean:=coalesce((payload->>'published')::boolean,false);
begin
 if not iq_private.admin() then raise exception 'Acesso negado' using errcode='42501';end if;
 if kind='projects' then
 insert into public.projects(id,title,description,slug,location,details,image,category_id,featured,archived,position,published)
 values(item,payload->>'title',payload->>'description',payload->>'slug',payload->>'location',payload->>'details',(payload->>'image')::uuid,(payload->>'category_id')::uuid,(payload->>'featured')::boolean,(payload->>'archived')::boolean,ord,pub)
 on conflict(id) do update set title=excluded.title,description=excluded.description,slug=excluded.slug,location=excluded.location,details=excluded.details,image=excluded.image,category_id=excluded.category_id,featured=excluded.featured,archived=excluded.archived,position=ord,published=pub;
 delete from public.project_photos where project_id=item;
 insert into public.project_photos(project_id,photo_id,position) select item,x,n from unnest(photos_list) with ordinality t(x,n);
 delete from public.project_videos where project_id=item;
 insert into public.project_videos(project_id,video_id,position) select item,x,n from unnest(videos_list) with ordinality t(x,n);
 elsif kind='albums' then
 insert into public.albums(id,title,description,position,published) values(item,payload->>'title',payload->>'description',ord,pub)
 on conflict(id) do update set title=excluded.title,description=excluded.description,position=ord,published=pub;
 delete from public.album_photos where album_id=item;
 insert into public.album_photos(album_id,photo_id,position) select item,x,n from unnest(photos_list) with ordinality t(x,n);
 elsif kind='photos' then
 insert into public.photos(id,title,caption,location,image,category_id,position,published)
 values(item,payload->>'title',payload->>'caption',payload->>'location',(payload->>'image')::uuid,(payload->>'category_id')::uuid,ord,pub)
 on conflict(id) do update set title=excluded.title,caption=excluded.caption,location=excluded.location,image=excluded.image,category_id=excluded.category_id,position=ord,published=pub;
 delete from public.album_photos where photo_id=item and not(album_id=any(albums_list));
 insert into public.album_photos(album_id,photo_id,position) select x,item,ord from unnest(albums_list) t(x) on conflict do nothing;
 else raise exception 'Tipo inválido'; end if;
 return item;
end $$;
revoke all on function public.iq_save(text,jsonb,uuid[],uuid[],uuid[]) from public,anon;
grant execute on function public.iq_save(text,jsonb,uuid[],uuid[],uuid[]) to authenticated;
commit;
