begin;

create or replace function public.normalizar_cliente()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.nombre is not null then
    new.nombre := btrim(new.nombre);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_clientes_normalizar on public.clientes;

create trigger trg_clientes_normalizar
before insert or update of nombre on public.clientes
for each row
execute function public.normalizar_cliente();

create or replace function public.normalizar_condominio()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.nombre_condominio is not null then
    new.nombre_condominio := btrim(new.nombre_condominio);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_condominios_normalizar on public.condominios;

create trigger trg_condominios_normalizar
before insert or update of nombre_condominio on public.condominios
for each row
execute function public.normalizar_condominio();

create or replace function public.normalizar_delegacion()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.nombre_delegacion is not null then
    new.nombre_delegacion := btrim(new.nombre_delegacion);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_delegaciones_normalizar on public.delegaciones;

create trigger trg_delegaciones_normalizar
before insert or update of nombre_delegacion on public.delegaciones
for each row
execute function public.normalizar_delegacion();

commit;
