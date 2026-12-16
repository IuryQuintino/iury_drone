-- Reserva de espaço no navegador sem publicar a biblioteca de arquivos.
begin;
alter table public.photos add column width int, add column height int;
update public.photos p set width=m.width,height=m.height from public.media m where m.id=p.image;
create function iq_private.photo_dimensions() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 select m.width,m.height into new.width,new.height from public.media m where m.id=new.image;
 return new;
end $$;
create trigger measure_photo before insert or update of image,width,height on public.photos for each row execute function iq_private.photo_dimensions();
alter table public.photos alter column width set not null, alter column height set not null;
commit;
