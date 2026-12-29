-- Run with psql in an empty test database. Never targets existing leads.
\set ON_ERROR_STOP on
begin;
create table public.leads (email text unique, phone text);
insert into public.leads values ('Old@Example.com', '+48 (123) 456-789'),
                                ('other@example.com', '48123456789');
\ir ../migrations/20261229000100_prevent_duplicate_leads.sql

do $$
begin
  insert into public.leads values ('new@example.com', '0048 123-456-789'),
                                  (' OLD@example.com ', '+49 123456789');
  if found then raise exception 'Accepted a duplicate phone or email'; end if;

  insert into public.leads values ('new@example.com', '+49 123456789');
  if not found then raise exception 'Rejected a different country code'; end if;

  insert into public.leads values ('third@example.com', null), (null, '+48 999999999');
  if (select count(*) from public.leads) <> 5 then
    raise exception 'Missing identifiers or historical records handled incorrectly';
  end if;
end;
$$;
rollback;
