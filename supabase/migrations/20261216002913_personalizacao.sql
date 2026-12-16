-- Versão 1.1. Não reinicializa o acervo nem muda os administradores existentes.
begin;
alter table public.site_settings
 add column if not exists appearance jsonb not null default '{}'::jsonb check(jsonb_typeof(appearance) = 'object'),
 add column if not exists mobile_cover uuid references public.media(id);
alter table public.site_sections
 add column if not exists image uuid references public.media(id),
 add column if not exists nav_label text check(char_length(nav_label)<=18),
 add column if not exists nav_hidden boolean not null default false;
create index if not exists iq_section_image on public.site_sections(image) where published;
-- Política adicional e limitada aos novos campos. Demais políticas de Storage permanecem iguais.
create or replace function iq_private.visible_background(filename text)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists (
  select 1 from public.site_sections where published and image::text||'.webp'=filename
  union all select 1 from public.site_settings where mobile_cover::text||'.webp'=filename
 );
$$;
revoke all on function iq_private.visible_background(text) from public;
grant execute on function iq_private.visible_background(text) to anon,authenticated;
drop policy if exists iq_visible_background on storage.objects;
create policy iq_visible_background on storage.objects for select to anon,authenticated
 using(bucket_id='iq-media' and iq_private.visible_background(name));
notify pgrst, 'reload schema';
commit;
