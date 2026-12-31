-- =====================================================================
-- The Jukebox — Grammar Songs Library (Supabase Setup)
-- Run this ONE time in: Supabase Dashboard -> SQL Editor -> New query
-- =====================================================================

create extension if not exists pgcrypto;

create table if not exists public.jukebox_songs (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 140),
  grammar text not null check (char_length(trim(grammar)) between 1 and 60),
  url text not null check (url ~* '^https?://'),
  cover_url text check (cover_url is null or cover_url = '' or cover_url ~* '^https?://'),
  lyrics text,
  sort_order integer not null default 0,
  is_unlisted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe upgrade if the table already existed before unlisted share links
alter table public.jukebox_songs
  add column if not exists is_unlisted boolean not null default false;

create index if not exists jukebox_songs_order_idx
  on public.jukebox_songs (sort_order asc, created_at asc);

create or replace function public.jukebox_songs_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_jukebox_songs_updated_at on public.jukebox_songs;
create trigger trg_jukebox_songs_updated_at
  before update on public.jukebox_songs
  for each row execute function public.jukebox_songs_touch_updated_at();

alter table public.jukebox_songs enable row level security;

-- Everyone can listen to public songs on /tools/Jukebox/
grant usage on schema public to anon, authenticated, service_role;
grant select on public.jukebox_songs to anon, authenticated;
grant all on public.jukebox_songs to service_role;

drop policy if exists "jukebox_songs_public_read" on public.jukebox_songs;
create policy "jukebox_songs_public_read"
  on public.jukebox_songs
  for select
  to anon, authenticated
  using (is_unlisted = false);

-- Single-song lookup by exact UUID (allows private "share link only" songs
-- to open via /tools/Jukebox/?song=<id> without listing them publicly)
create or replace function public.get_jukebox_song_by_id(p_id uuid)
returns table (
  id uuid,
  title text,
  grammar text,
  url text,
  cover_url text,
  lyrics text,
  sort_order integer,
  is_unlisted boolean
)
language sql
security definer
set search_path = public
as $$
  select id, title, grammar, url, cover_url, lyrics, sort_order, is_unlisted
  from public.jukebox_songs
  where public.jukebox_songs.id = p_id
  limit 1;
$$;

grant execute on function public.get_jukebox_song_by_id(uuid) to anon, authenticated, service_role;

-- Writes are intentionally restricted to the server's SUPABASE_SERVICE_ROLE_KEY
-- via the password-protected /api/admin/jukebox/* endpoints.

-- Optional: seed the 5 existing starter grammar songs (safe to re-run)
insert into public.jukebox_songs (title, grammar, url, cover_url, lyrics, sort_order)
select v.title, v.grammar, v.url, v.cover_url, v.lyrics, v.sort_order
from (
  values
    ('Simple Past · Version 1', 'Simple Past', 'https://cdn.imgurl.ir/uploads/u14256_.mp3', null::text, null::text, 10),
    ('Simple Past · Version 2', 'Simple Past', 'https://cdn.imgurl.ir/uploads/x82844_.mp3', null::text, null::text, 20),
    ('Present Simple · Love, Like, Hate', 'Present Simple', 'https://cdn.imgurl.ir/uploads/n63894_.mp3', null::text, null::text, 30),
    (
      'The Way She Goes, The Way He Knows · Version 1',
      'Present Simple',
      'https://cdn.imgurl.ir/uploads/s824794_.mp3',
      null::text,
      E'Yeah, yeah...\nI see her every day...\nAnd I think she doesn''t know...\n\nShe gets up when the morning light comes in,\nShe brushes her teeth and wears a little grin.\nShe gets dressed, then she brushes her hair,\nShe goes to school like she doesn''t even care.\n\nShe always looks cool, she''s got her own style,\nShe sometimes laughs, and it makes me smile.\nShe studies hard, but she knows how to play,\nAnd I think about her all through the day!\n\nShe goes, she knows, she steals the show,\nShe''s got that special kind of glow.\nShe plays it cool, but I can see,\nMaybe she''s thinking about me!\n\nHe goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!\n\nOh-oh-oh! It''s a feeling we can''t hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it''s love... who knows? Who knows?\n\nHe gets up late, he''s always in a rush,\nHe brushes his teeth, then he starts to blush.\nHe gets dressed, then he goes to school,\nHe thinks he''s quiet, but he acts so cool!\n\nHe exercises, he likes to play,\nHe hangs out with his friends all day.\nHe comes home, relaxes for a while,\nAnd somehow he always makes me smile!\n\nHe goes, he knows, he steals the show,\nHe''s got that special kind of glow.\nHe plays it cool, but I can see,\nMaybe he''s thinking about me!\n\nHe goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!\n\nOh-oh-oh! It''s a feeling we can''t hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it''s love... who knows? Who knows?\n\nShe takes a shower, then she gets undressed...\nHe takes a bath, but he thinks he''s the best!\n\nShe brushes her hair before she goes to bed...\nHe''s got a million little thoughts in his head!\n\nShe sometimes calls me late at night...\nHe always makes me feel alright!\n\nMaybe tomorrow, maybe tonight,\nWe''ll finally get the timing right!\n\nDoes she like me?\nDoes he like me?\n\nIs she thinking?\nIs he dreaming?\n\nOne, two, three, let''s make it clear!\nThe one I want is standing here!\n\nHe goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!\n\nOh-oh-oh! It''s a feeling we can''t hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it''s love... who knows? Who knows?\n\nShe likes me?\nHe likes me?\nI think she knows!\nI think he knows!\nHe goes, she goes...\nAnd everybody knows!\nOh-oh-oh!',
      40
    ),
    (
      'The Way She Goes, The Way He Knows · Version 2',
      'Present Simple',
      'https://cdn.imgurl.ir/uploads/v67040_.mp3',
      null::text,
      E'Yeah, yeah...\nI see her every day...\nAnd I think she doesn''t know...\n\nShe gets up when the morning light comes in,\nShe brushes her teeth and wears a little grin.\nShe gets dressed, then she brushes her hair,\nShe goes to school like she doesn''t even care.\n\nShe always looks cool, she''s got her own style,\nShe sometimes laughs, and it makes me smile.\nShe studies hard, but she knows how to play,\nAnd I think about her all through the day!\n\nShe goes, she knows, she steals the show,\nShe''s got that special kind of glow.\nShe plays it cool, but I can see,\nMaybe she''s thinking about me!\n\nHe goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!\n\nOh-oh-oh! It''s a feeling we can''t hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it''s love... who knows? Who knows?\n\nHe gets up late, he''s always in a rush,\nHe brushes his teeth, then he starts to blush.\nHe gets dressed, then he goes to school,\nHe thinks he''s quiet, but he acts so cool!\n\nHe exercises, he likes to play,\nHe hangs out with his friends all day.\nHe comes home, relaxes for a while,\nAnd somehow he always makes me smile!\n\nHe goes, he knows, he steals the show,\nHe''s got that special kind of glow.\nHe plays it cool, but I can see,\nMaybe he''s thinking about me!\n\nHe goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!\n\nOh-oh-oh! It''s a feeling we can''t hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it''s love... who knows? Who knows?\n\nShe takes a shower, then she gets undressed...\nHe takes a bath, but he thinks he''s the best!\n\nShe brushes her hair before she goes to bed...\nHe''s got a million little thoughts in his head!\n\nShe sometimes calls me late at night...\nHe always makes me feel alright!\n\nMaybe tomorrow, maybe tonight,\nWe''ll finally get the timing right!\n\nDoes she like me?\nDoes he like me?\n\nIs she thinking?\nIs he dreaming?\n\nOne, two, three, let''s make it clear!\nThe one I want is standing here!\n\nHe goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!\n\nOh-oh-oh! It''s a feeling we can''t hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it''s love... who knows? Who knows?\n\nShe likes me?\nHe likes me?\nI think she knows!\nI think he knows!\nHe goes, she goes...\nAnd everybody knows!\nOh-oh-oh!',
      50
    ),
    ('Big or Small · Version 1', 'Adjectives', 'https://cdn.imgurl.ir/uploads/u188041_.mp3', null::text, null::text, 60),
    ('Big or Small · Version 2', 'Adjectives', 'https://cdn.imgurl.ir/uploads/t30249_.mp3', null::text, null::text, 70),
    ('We''re on Our Way · Version 1', 'Present Continuous', 'https://cdn.imgurl.ir/uploads/j017445_.mp3', null::text, null::text, 80),
    ('We''re on Our Way · Version 2', 'Present Continuous', 'https://cdn.imgurl.ir/uploads/h496200_.mp3', null::text, null::text, 90),
    ('Whose Is It? · Version 1', 'Possessives', 'https://cdn.imgurl.ir/uploads/d866739_.mp3', null::text, null::text, 100),
    ('Whose Is It? · Version 2', 'Possessives', 'https://cdn.imgurl.ir/uploads/b53799_.mp3', null::text, null::text, 110),
    ('What Are We Doing Tonight? · Version 1', 'Present Continuous', 'https://cdn.imgurl.ir/uploads/e752103_.mp3', null::text, null::text, 120),
    ('What Are We Doing Tonight? · Version 2', 'Present Continuous', 'https://cdn.imgurl.ir/uploads/g910741_.mp3', null::text, null::text, 130)
) as v(title, grammar, url, cover_url, lyrics, sort_order)
where not exists (
  select 1 from public.jukebox_songs j where j.url = v.url
);
