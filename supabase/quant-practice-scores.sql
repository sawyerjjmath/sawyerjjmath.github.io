-- Quantitative practice assessment: public board and one score per verified account.
-- Apply in the same Supabase project as The Quiet Instruments.
-- Email OTP is handled by Supabase Auth; this script never stores email addresses.

create schema if not exists oa_private;
revoke all on schema oa_private from public, anon, authenticated;

create table if not exists oa_private.scores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  section_points jsonb not null,
  points numeric(6,2) not null check (points between 0 and 175),
  submitted_at timestamptz not null default now(),
  constraint oa_name_length check (char_length(display_name) between 1 and 24)
);
revoke all on oa_private.scores from public, anon, authenticated;
alter table oa_private.scores enable row level security;

create or replace function public.oa_submit_score(p_name text, p_sections jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(p_name);
  v_key text;
  v_points numeric := 0;
  v_value numeric;
  v_max integer;
  v_limits jsonb := '{"odds":30,"logic":30,"likelihood":20,"intervals":15,"books":20,"zap":60}'::jsonb;
begin
  if v_uid is null then raise exception 'Verify your email before posting a score.'; end if;
  if v_name is null or v_name !~ '^[[:alnum:] ._''-]{1,24}$' then
    raise exception 'Use 1–24 letters, numbers, spaces, periods, apostrophes, underscores or hyphens.';
  end if;
  if p_sections is null or jsonb_typeof(p_sections) <> 'object' or
     (select count(*) from jsonb_object_keys(p_sections)) <> 6 then
    raise exception 'Finish all six sections before posting.';
  end if;
  for v_key in select jsonb_object_keys(v_limits) loop
    v_max := (v_limits ->> v_key)::integer;
    if not p_sections ? v_key or jsonb_typeof(p_sections -> v_key) <> 'number' then
      raise exception 'A section result is missing.';
    end if;
    v_value := (p_sections ->> v_key)::numeric;
    if v_value < 0 or v_value > v_max or v_value * 4 <> trunc(v_value * 4) then
      raise exception 'A section result is out of range.';
    end if;
    v_points := v_points + v_value;
  end loop;
  insert into oa_private.scores(user_id, display_name, section_points, points)
  values(v_uid, v_name, p_sections, v_points);
  return jsonb_build_object('name', v_name, 'points', v_points, 'maximum', 175);
exception when unique_violation then
  raise exception 'This email has already posted a score.';
end;
$$;

create or replace function public.oa_leaderboard()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'entries', coalesce(jsonb_agg(jsonb_build_object(
      'name', s.display_name,
      'points', s.points,
      'submitted_at', s.submitted_at
    ) order by s.points desc, s.submitted_at asc), '[]'::jsonb),
    'total', (select count(*) from oa_private.scores)
  )
  from (
    select display_name, points, submitted_at
    from oa_private.scores
    order by points desc, submitted_at asc
    limit 50
  ) s;
$$;

revoke all on function public.oa_submit_score(text,jsonb) from public, anon;
grant execute on function public.oa_submit_score(text,jsonb) to authenticated;
revoke all on function public.oa_leaderboard() from public;
grant execute on function public.oa_leaderboard() to anon, authenticated;
