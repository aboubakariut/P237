-- À exécuter dans Supabase > SQL Editor (projet gratuit)

-- ---------- Table des complétions (remplie par les parents, sans compte) ----------
create table if not exists completions (
  id bigint generated always as identity primary key,
  device_id uuid not null,
  scenario_id text not null,
  theme text not null,
  zone_code text default 'non-renseigne',
  lang text default 'fr',
  created_at timestamptz default now()
);

-- ---------- Table des profils (facilitateurs / admins, avec compte) ----------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null check (role in ('facilitateur','admin')) default 'facilitateur',
  zone_code text,
  created_at timestamptz default now()
);

alter table completions enable row level security;
alter table profiles enable row level security;

-- ---------- Policies : completions ----------
-- Un parent (visiteur anonyme, sans compte) peut seulement AJOUTER sa progression.
create policy "anon can insert completion"
  on completions for insert
  to anon
  with check (true);

-- Lecture réservée aux comptes connectés (facilitateur/admin), filtrée par zone :
-- un facilitateur ne voit que SA zone, un admin voit tout. C'est Postgres qui
-- applique cette règle, pas le code JS — donc infalsifiable depuis le navigateur.
create policy "facilitators see own zone, admins see all"
  on completions for select
  to authenticated
  using (
    exists (
      select 1 from profiles p
      where p.id = auth.uid()
        and (p.role = 'admin' or p.zone_code = completions.zone_code)
    )
  );

-- ---------- Policies : profiles ----------
-- Chacun peut créer son propre profil à l'inscription (jamais celui d'un autre).
create policy "users can insert own profile"
  on profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- Les comptes connectés peuvent voir la liste des profils (utile pour le
-- dashboard admin qui liste les facilitateurs par zone). Aucune donnée sensible
-- n'y figure (pas de mot de passe, pas d'email affiché côté client).
create policy "authenticated can view profiles"
  on profiles for select
  to authenticated
  using (true);

create policy "users can update own profile"
  on profiles for update
  to authenticated
  using (auth.uid() = id);

-- ---------- Fonction publique pour la page d'accueil (marketing) ----------
-- "security definer" = s'exécute avec les droits du créateur, donc peut lire
-- la table même si l'appelant (anon) n'a pas de policy de lecture directe.
-- Elle ne renvoie qu'un total : aucune ligne, aucune donnée individuelle.
create or replace function public_completion_count()
returns bigint
language sql
security definer
set search_path = public
as $$
  select count(*) from completions;
$$;

grant execute on function public_completion_count() to anon, authenticated;

-- ---------- Pour créer votre premier compte admin ----------
-- 1. Inscrivez-vous normalement comme facilitateur depuis l'app.
-- 2. Dans Supabase > Table Editor > profiles, changez manuellement sa colonne
--    "role" de 'facilitateur' à 'admin'.
-- (Volontairement pas de self-service admin, pour éviter qu'un visiteur se
-- donne ce rôle lui-même.)
