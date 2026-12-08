-- The Night Before (Puzzle 3, December 2026)
-- Server side for sign-in, seal limits, the Last Table and the crew list.
--
-- Run this whole file in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run again; it recreates the functions and leaves stored progress alone.
--
-- This file holds no answers: those, and the positions of the Last Table and the Rematch,
-- are loaded from a private seed file that is never committed (night-before.private.sql).
-- Everything lives in the private schema "nb_private", which the browser cannot read.
-- The page talks to the database only through the functions marked "the page calls" below.

create schema if not exists nb_private;
revoke all on schema nb_private from public, anon, authenticated;

-- ---------------------------------------------------------------- tables

-- settings: tree, kitchen, belfry, hangar, pond, rooftops, field, then table and rematch
create table if not exists nb_private.answers (
  setting   text primary key,
  ord       int  not null unique,
  accepted  text[] not null,          -- every accepted answer, already in canonical form
  max_seals int  not null check (max_seals > 0)
);

-- the positions of the Last Table and the Rematch, sent only to players who have earned them
create table if not exists nb_private.tables (
  name text primary key check (name in ('table', 'rematch')),
  body jsonb not null
);

create table if not exists nb_private.progress (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  started_at   timestamptz not null default now(),
  sealed       jsonb not null default '{}'::jsonb,   -- {"tree": "59", ...}
  used         jsonb not null default '{}'::jsonb,   -- {"tree": 1, ...} seals spent
  finished_at  timestamptz,                          -- the Last Table sealed: the sleigh rises
  crowned_at   timestamptz,                          -- the Rematch sealed
  display_name text check (display_name is null or char_length(display_name) between 1 and 24)
);

create table if not exists nb_private.guesses (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  setting text not null,
  guess   text not null,
  correct boolean not null,
  at      timestamptz not null default now()
);

revoke all on all tables in schema nb_private from public, anon, authenticated;

-- ---------------------------------------------------------------- helpers

create or replace function nb_private.state_for(uid uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with p as (select * from nb_private.progress where user_id = uid),
       bells as (select count(*) as n from nb_private.answers a, p
                 where a.ord <= 7 and p.sealed ? a.setting)
  select jsonb_build_object(
    'sealed',       coalesce((select sealed from p), '{}'::jsonb),
    'remaining',    (select jsonb_object_agg(a.setting,
                       a.max_seals - coalesce(((select used from p) ->> a.setting)::int, 0))
                     from nb_private.answers a),
    'limits',       (select jsonb_object_agg(a.setting, a.max_seals) from nb_private.answers a),
    'finished_at',  (select finished_at from p),
    'crowned_at',   (select crowned_at from p),
    'display_name', (select display_name from p),
    'table',        case when (select n from bells) >= 7
                         then (select body from nb_private.tables where name = 'table') end,
    'rematch',      case when (select sealed from p) ? 'table'
                         then (select body from nb_private.tables where name = 'rematch') end
  );
$$;

-- a move written as two squares, like "c7-d7"; null if malformed
create or replace function nb_private.two_cells(g text)
returns text
language plpgsql immutable set search_path = ''
as $$
declare m text[];
begin
  m := regexp_match(g, '^([a-z])0*([0-9]{1,3})-?([a-z])0*([0-9]{1,3})$');
  if m is null then return null; end if;
  return m[1] || m[2] || '-' || m[3] || m[4];
end;
$$;

-- canonical form of a move in a setting, or null if it is not well formed
create or replace function nb_private.move_form(p_kind text, g text)
returns text
language plpgsql immutable set search_path = ''
as $$
declare m text[];
begin
  if p_kind in ('tree', 'rooftops') then
    if g !~ '^[0-9]{1,4}$' then return null; end if;
    return (g::int)::text;
  elsif p_kind = 'kitchen' then
    m := regexp_match(g, '^([abc])0*([0-9]{1,3})$');
    if m is null then return null; end if;
    return m[1] || m[2];
  elsif p_kind = 'pond' then
    m := regexp_match(g, '^([a-p])0*([0-9]{1,2})$');
    if m is null then return null; end if;
    return m[1] || m[2];
  elsif p_kind in ('hangar', 'field') then
    return nb_private.two_cells(g);
  elsif p_kind = 'belfry' then
    -- a group of bells on one beam, like "a12-13" (or a single bell, "a12")
    m := regexp_match(g, '^([a-h])0*([0-9]{1,9})(?:-0*([0-9]{1,9}))?$');
    if m is null then return null; end if;
    return m[1] || m[2] || '-' || coalesce(m[3], m[2]);
  end if;
  return null;
end;
$$;

create or replace function nb_private.normalize(p_setting text, p_guess text)
returns text
language plpgsql immutable set search_path = ''
as $$
declare g text; m text[]; nums text[]; kind text;
begin
  if p_guess is null or char_length(p_guess) > 80 then return null; end if;
  g := lower(btrim(regexp_replace(p_guess, '[‐‑‒–—−]', '-', 'g')));
  if p_setting = 'belfry' then
    -- three beam lengths
    select array_agg((x[1]::numeric)::text) into nums from regexp_matches(g, '([0-9]{1,6})', 'g') as x;
    if g !~ '^[0-9]{1,6}([ ,;]+[0-9]{1,6}){2}$' then return null; end if;
    return array_to_string(nums, ' ');
  elsif p_setting in ('table', 'rematch') then
    m := regexp_match(g, '^(vii|vi|iv|v|iii|ii|i)[ .:,]+(.+)$');
    if m is null then return null; end if;
    kind := case m[1] when 'i' then 'tree' when 'ii' then 'kitchen' when 'iii' then 'belfry'
                      when 'iv' then 'hangar' when 'v' then 'pond' when 'vi' then 'rooftops' else 'field' end;
    g := nb_private.move_form(kind, regexp_replace(m[2], '\s', '', 'g'));
    if g is null then return null; end if;
    return m[1] || ' ' || g;
  end if;
  return nb_private.move_form(p_setting, regexp_replace(g, '\s', '', 'g'));
end;
$$;

-- ---------------------------------------------------------------- functions the page calls

create or replace function public.nb_state()
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into nb_private.progress (user_id) values (uid) on conflict do nothing;
  return nb_private.state_for(uid);
end;
$$;

-- one seal attempt; returns {"result": sealed | wrong | exhausted | already | locked | malformed, "state": ...}
create or replace function public.nb_seal(p_setting text, p_guess text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  a   nb_private.answers;
  p   nb_private.progress;
  n   int;
  g   text;
  ok  boolean;
  bells int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select * into a from nb_private.answers where setting = p_setting;
  if not found then raise exception 'no such setting' using errcode = '22023'; end if;

  insert into nb_private.progress (user_id) values (uid) on conflict do nothing;
  select * into p from nb_private.progress where user_id = uid for update;   -- serialises attempts

  select count(*) into bells from nb_private.answers x where x.ord <= 7 and p.sealed ? x.setting;
  if (p_setting = 'table' and bells < 7) or (p_setting = 'rematch' and not (p.sealed ? 'table')) then
    return jsonb_build_object('result', 'locked', 'state', nb_private.state_for(uid));
  end if;
  if p.sealed ? p_setting then
    return jsonb_build_object('result', 'already', 'state', nb_private.state_for(uid));
  end if;
  n := coalesce((p.used ->> p_setting)::int, 0);
  if n >= a.max_seals then
    return jsonb_build_object('result', 'exhausted', 'state', nb_private.state_for(uid));
  end if;

  g := nb_private.normalize(p_setting, p_guess);
  if g is null then   -- a malformed entry does not spend a seal
    return jsonb_build_object('result', 'malformed', 'state', nb_private.state_for(uid));
  end if;

  ok := g = any (a.accepted);
  update nb_private.progress set
    used        = used || jsonb_build_object(p_setting, n + 1),
    sealed      = case when ok then sealed || jsonb_build_object(p_setting, g) else sealed end,
    finished_at = case when ok and p_setting = 'table' then now() else finished_at end,
    crowned_at  = case when ok and p_setting = 'rematch' then now() else crowned_at end
  where user_id = uid;
  insert into nb_private.guesses (user_id, setting, guess, correct) values (uid, p_setting, g, ok);

  return jsonb_build_object('result', case when ok then 'sealed' else 'wrong' end, 'state', nb_private.state_for(uid));
end;
$$;

create or replace function public.nb_set_name(p_name text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare uid uuid := auth.uid(); nm text := btrim(p_name);
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if nm is null or char_length(nm) not between 1 and 24 or nm !~ '^[[:alnum:] ._''-]+$' then
    raise exception 'names are 1–24 letters, numbers, spaces or . _ '' -' using errcode = '22023';
  end if;
  update nb_private.progress set display_name = nm where user_id = uid and finished_at is not null;
  if not found then raise exception 'only the sleigh crew can sign' using errcode = '42501'; end if;
  return nb_private.state_for(uid);
end;
$$;

create or replace function public.nb_leaderboard()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'solvers', (select count(*) from nb_private.progress where finished_at is not null),
    'board',   coalesce((
      select jsonb_agg(jsonb_build_object('name', display_name, 'finished_at', finished_at,
                                          'crowned', crowned_at is not null) order by finished_at)
      from (select display_name, finished_at, crowned_at from nb_private.progress
            where finished_at is not null and display_name is not null
            order by finished_at limit 60) top
    ), '[]'::jsonb)
  );
$$;

-- ---------------------------------------------------------------- permissions

revoke all on function nb_private.state_for(uuid)            from public, anon, authenticated;
revoke all on function nb_private.two_cells(text)            from public, anon, authenticated;
revoke all on function nb_private.move_form(text, text)      from public, anon, authenticated;
revoke all on function nb_private.normalize(text, text)      from public, anon, authenticated;
revoke all on function public.nb_state()                     from public, anon;
revoke all on function public.nb_seal(text, text)            from public, anon;
revoke all on function public.nb_set_name(text)              from public, anon;
revoke all on function public.nb_leaderboard()               from public;

grant execute on function public.nb_state()          to authenticated;
grant execute on function public.nb_seal(text, text) to authenticated;
grant execute on function public.nb_set_name(text)   to authenticated;
grant execute on function public.nb_leaderboard()    to anon, authenticated;
