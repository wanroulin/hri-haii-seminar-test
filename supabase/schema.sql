-- HRI/HAII central experiment storage
-- Run this file once in Supabase Dashboard > SQL Editor.
create sequence if not exists public.participant_number_seq start 1;

create table if not exists public.experiment_sessions (
  participant_number bigint primary key,
  participant_id text not null unique,
  assigned_tone text not null check (assigned_tone in ('A', 'B')),
  mode_order smallint not null check (mode_order between 1 and 3),
  session_data jsonb not null default '{}'::jsonb,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.experiment_sessions enable row level security;
revoke all on public.experiment_sessions from anon, authenticated;
grant all on public.experiment_sessions to service_role;

create or replace function public.allocate_experiment_participant(
  p_token_hash text,
  p_requested_id text default null,
  p_requested_tone text default null,
  p_requested_mode_order smallint default null
)
returns table(participant_id text, assigned_tone text, mode_order smallint)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_number bigint;
  v_id text;
  v_tone text;
  v_mode smallint;
  v_a bigint;
  v_b bigint;
begin
  -- Serialize allocation so ID and A/B balancing remain consistent under concurrency.
  perform pg_advisory_xact_lock(7219042026);

  select count(*) filter (where s.assigned_tone = 'A'),
         count(*) filter (where s.assigned_tone = 'B')
    into v_a, v_b
    from public.experiment_sessions s;

  if p_requested_id is not null and btrim(p_requested_id) <> '' then
    if upper(p_requested_id) !~ '^P[0-9]+$' then
      raise exception 'Invalid participant ID';
    end if;
    v_id := upper(p_requested_id);
    v_number := substring(v_id from 2)::bigint;
    if exists (select 1 from public.experiment_sessions s where s.participant_id = v_id) then
      raise exception 'Participant ID already exists';
    end if;
    perform setval('public.participant_number_seq', greatest(v_number, nextval('public.participant_number_seq')), true);
  else
    v_number := nextval('public.participant_number_seq');
    v_id := 'P' || lpad(v_number::text, 3, '0');
  end if;

  v_tone := case
    when upper(coalesce(p_requested_tone, '')) in ('A', 'B') then upper(p_requested_tone)
    when v_a <= v_b then 'A'
    else 'B'
  end;

  v_mode := case
    when p_requested_mode_order in (1, 2, 3) then p_requested_mode_order
    else (((v_number - 1) % 3) + 1)::smallint
  end;

  insert into public.experiment_sessions
    (participant_number, participant_id, assigned_tone, mode_order, token_hash)
  values (v_number, v_id, v_tone, v_mode, p_token_hash);

  return query select v_id, v_tone, v_mode;
end;
$$;

revoke all on function public.allocate_experiment_participant(text, text, text, smallint) from public, anon, authenticated;
grant execute on function public.allocate_experiment_participant(text, text, text, smallint) to service_role;
