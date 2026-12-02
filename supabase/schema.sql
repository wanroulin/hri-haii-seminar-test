-- HRI/HAII central experiment storage
create sequence if not exists public.participant_number_seq start 1;

create table if not exists public.experiment_sessions (
  participant_number bigint primary key,
  participant_id text not null unique,
  assigned_tone text not null check (assigned_tone in ('A','B')),
  mode_order smallint not null check (mode_order between 1 and 3),
  session_data jsonb not null default '{}'::jsonb,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.experiment_sessions enable row level security;
revoke all on public.experiment_sessions from anon, authenticated;
grant all on public.experiment_sessions to service_role;

-- Allocate unique IDs and balance A/B conditions atomically under concurrent arrivals.
create or replace function public.allocate_experiment_participant(p_token_hash text)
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
  perform pg_advisory_xact_lock(7219042026);

  select count(*) filter (where s.assigned_tone='A'),
         count(*) filter (where s.assigned_tone='B')
    into v_a, v_b
    from public.experiment_sessions s;

  v_number := nextval('public.participant_number_seq');
  v_id := 'P' || lpad(v_number::text, 3, '0');
  v_tone := case when v_a <= v_b then 'A' else 'B' end;
  v_mode := (((v_number - 1) % 3) + 1)::smallint;

  insert into public.experiment_sessions
    (participant_number, participant_id, assigned_tone, mode_order, token_hash)
  values (v_number, v_id, v_tone, v_mode, p_token_hash);

  return query select v_id, v_tone, v_mode;
end;
$$;

revoke all on function public.allocate_experiment_participant(text) from public, anon, authenticated;
grant execute on function public.allocate_experiment_participant(text) to service_role;
