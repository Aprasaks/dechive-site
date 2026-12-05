-- 2026-12-05 DECHIVE 사이트 트래픽 한곳 모으기 (dechive.dev · dechive.wiki · dechive.app · 레터 · 군산.com)
-- 사이트마다 https://dechive.dev/t.js 한 줄 → 이 DB의 traffic_hit() → 아이폰 방 오른쪽 모니터가 traffic_stats()를 읽는다.
-- IP는 저장하지 않는다: 하루마다 바뀌는 해시(비공개 소금 + 날짜 + IP + 브라우저)만. 쿠키 없음. 원본 줄은 아무도 못 읽는다(RLS, 정책 없음).
create table if not exists public.traffic_hits (
  id bigint generated always as identity primary key,
  site text not null,
  day date not null,
  visitor text not null,
  path text not null default '/',
  referrer text,
  created_at timestamptz not null default now()
);
create index if not exists traffic_hits_site_day on public.traffic_hits (site, day);
alter table public.traffic_hits enable row level security;

create table if not exists public.traffic_salt (id int primary key default 1, salt text not null);
alter table public.traffic_salt enable row level security;
insert into public.traffic_salt (id, salt) values (1, encode(extensions.gen_random_bytes(24), 'hex')) on conflict (id) do nothing;
revoke all on public.traffic_hits from anon, authenticated;
revoke all on public.traffic_salt from anon, authenticated;

create or replace function public.traffic_hit(p_path text, p_referrer text default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare
  h json; o text; host text; s text; ua text; ip text; salt text; ref text; p text;
  d date := (now() at time zone 'Asia/Seoul')::date;
begin
  h := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  o := lower(coalesce(h->>'origin', ''));
  host := replace(replace(o, 'https://', ''), 'www.', '');
  s := case host
    when 'dechive.dev' then 'dechive.dev'
    when 'dechive.wiki' then 'dechive.wiki'
    when 'dechive.app' then 'dechive.app'
    when 'letter.dechive.app' then 'letter'
    when 'xn--6e0b287a.com' then 'gunsan.com'
    else null end;
  if s is null or o not like 'https://%' then return; end if;
  ua := coalesce(h->>'user-agent', '');
  if ua = '' or ua ~* '(bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|yeti|daum)' then return; end if;
  p := left(coalesce(nullif(split_part(split_part(coalesce(p_path, '/'), '?', 1), '#', 1), ''), '/'), 200);
  if p ~ '^/(admin|studio|api|jarvis-remote)(/|$)' then return; end if;
  ip := trim(split_part(coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', h->>'x-forwarded-for', ''), ',', 1));
  select t.salt into salt from traffic_salt t where t.id = 1;
  ref := lower(substring(coalesce(p_referrer, '') from '^https?://([^/:?#]+)'));
  if ref like 'www.%' then ref := substr(ref, 5); end if;
  if ref = host then ref := null; end if;
  insert into traffic_hits (site, day, visitor, path, referrer)
  values (s, d, left(encode(digest(salt || d::text || ip || ua, 'sha256'), 'hex'), 24), p, nullif(ref, ''));
end $$;

create or replace function public.traffic_stats()
returns json language sql stable security definer set search_path = public as $$
  with t as (select (now() at time zone 'Asia/Seoul')::date as today),
  sites(site) as (values ('dechive.dev'), ('dechive.wiki'), ('dechive.app'), ('letter'), ('gunsan.com')),
  days as (select s.site, g::date as day from sites s, t, generate_series(t.today - 6, t.today, interval '1 day') g),
  agg as (select h.site, h.day, count(distinct h.visitor) as v, count(*) as n
          from traffic_hits h, t where h.day >= t.today - 6 group by h.site, h.day)
  select json_build_object('checkedAt', now(), 'sites', json_agg(x)) from (
    select s.site,
      (select json_agg(json_build_object('day', dd.day, 'visitors', coalesce(a.v, 0), 'views', coalesce(a.n, 0)) order by dd.day)
         from days dd left join agg a on a.site = dd.site and a.day = dd.day where dd.site = s.site) as days,
      (select coalesce(json_agg(json_build_object('name', q.path, 'count', q.c)), '[]'::json)
         from (select h.path, count(*) as c from traffic_hits h, t where h.site = s.site and h.day = t.today
               group by h.path order by c desc limit 5) q) as pages,
      (select coalesce(json_agg(json_build_object('name', q.referrer, 'count', q.c)), '[]'::json)
         from (select h.referrer, count(*) as c from traffic_hits h, t where h.site = s.site and h.day >= t.today - 6
               and h.referrer is not null group by h.referrer order by c desc limit 5) q) as referrers
    from sites s) x;
$$;

revoke all on function public.traffic_hit(text, text) from public;
revoke all on function public.traffic_stats() from public;
grant execute on function public.traffic_hit(text, text) to anon, authenticated;
grant execute on function public.traffic_stats() to anon, authenticated;
