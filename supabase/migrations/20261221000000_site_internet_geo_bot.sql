-- Enrichit le suivi du site internet (evenements_site, demandes_site)
-- avec la localisation déduite par Vercel (pays/région, aucune IP
-- conservée) et un indicateur de trafic automatisé (robot détecté au
-- User-Agent côté site). Colonnes nullable/à défaut, rétrocompatibles :
-- les lignes existantes et les appels n'envoyant pas encore ces champs
-- continuent de fonctionner sans changement.
alter table public.evenements_site
  add column if not exists country text,
  add column if not exists region text,
  add column if not exists is_bot boolean not null default false;

alter table public.demandes_site
  add column if not exists country text,
  add column if not exists region text,
  add column if not exists is_bot boolean not null default false;

create index if not exists evenements_site_owner_is_bot_idx
  on public.evenements_site(owner_id, is_bot);
