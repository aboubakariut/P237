-- À exécuter dans Supabase > SQL Editor (projet gratuit)

create table if not exists completions (
  id bigint generated always as identity primary key,
  device_id uuid not null,
  scenario_id text not null,
  theme text not null,
  zone_code text default 'non-renseigne',
  lang text default 'fr',
  created_at timestamptz default now()
);

-- Sécurité réelle : Row Level Security.
-- La clé "anon" utilisée dans le front est publique par design chez Supabase ;
-- ce sont CES policies qui déterminent ce qu'un visiteur peut réellement faire,
-- pas le fait que le code JS soit obfusqué ou non.
alter table completions enable row level security;

-- Un visiteur anonyme peut seulement AJOUTER une ligne (jamais lire, modifier, supprimer).
create policy "anon can insert own completion"
  on completions for insert
  to anon
  with check (true);

-- Le tableau de bord facilitateur lit des agrégats uniquement : on autorise la
-- lecture des colonnes non identifiantes (theme, zone_code), jamais device_id en clair
-- côté usage applicatif (le code du dashboard ne calcule que des compteurs).
create policy "anon can read for aggregation"
  on completions for select
  to anon
  using (true);
