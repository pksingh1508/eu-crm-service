-- Non-unique indexes allow historical duplicates to remain untouched.
create or replace function public.lead_phone_key(value text)
returns text language sql immutable strict parallel safe
set search_path = pg_catalog
as $$
  select nullif(regexp_replace(regexp_replace(value, '[^0-9]', '', 'g'), '^00', ''), '');
$$;

create index if not exists leads_phone_key_idx on public.leads (public.lead_phone_key(phone));
create index if not exists leads_email_key_idx on public.leads (lower(btrim(email)));

create or replace function public.skip_duplicate_lead()
returns trigger language plpgsql
set search_path = pg_catalog
as $$
declare
  email_key text := nullif(lower(btrim(new.email)), '');
  phone_key text := public.lead_phone_key(new.phone);
begin
  -- Acquire transaction locks in a consistent order. A waiting insert sees
  -- the previous transaction's committed row in the subsequent lookup.
  if email_key is not null then
    perform pg_advisory_xact_lock(1, hashtext(email_key));
  end if;
  if phone_key is not null then
    perform pg_advisory_xact_lock(2, hashtext(phone_key));
  end if;

  if exists (
    select 1 from public.leads
    where lower(btrim(email)) = email_key
       or public.lead_phone_key(phone) = phone_key
  ) then
    return null;
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_duplicate_lead on public.leads;
create trigger prevent_duplicate_lead before insert on public.leads
for each row execute function public.skip_duplicate_lead();
