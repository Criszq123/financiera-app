begin;

create or replace function public.registrar_auditoria_cliente()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.auditoria_clientes (
      cliente_id,
      operacion,
      usuario_id,
      datos_anteriores,
      datos_nuevos
    ) values (
      new.id,
      'INSERT',
      auth.uid(),
      null,
      to_jsonb(new)
    );
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if to_jsonb(old) is distinct from to_jsonb(new) then
      insert into public.auditoria_clientes (
        cliente_id,
        operacion,
        usuario_id,
        datos_anteriores,
        datos_nuevos
      ) values (
        new.id,
        'UPDATE',
        auth.uid(),
        to_jsonb(old),
        to_jsonb(new)
      );
    end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    insert into public.auditoria_clientes (
      cliente_id,
      operacion,
      usuario_id,
      datos_anteriores,
      datos_nuevos
    ) values (
      old.id,
      'DELETE',
      auth.uid(),
      to_jsonb(old),
      null
    );
    return old;
  end if;

  return null;
end;
$$;

drop trigger if exists trg_clientes_auditoria on public.clientes;

create trigger trg_clientes_auditoria
after insert or update or delete on public.clientes
for each row
execute function public.registrar_auditoria_cliente();

commit;
