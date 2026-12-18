begin;
alter table public.gestoria_legal_professionals
 add column country text not null default 'ES' check (country in ('ES','AD')),
 add column municipality text,
 add column postal_code text,
 add column office_lat double precision check (office_lat between -90 and 90),
 add column office_lon double precision check (office_lon between -180 and 180),
 add column jurisdictions text[] not null default array[]::text[] check (jurisdictions <@ array['ES','AD']::text[]),
 add column online boolean not null default false,
 add column directory_opt_in boolean not null default false,
 add constraint office_coordinates_pair check ((office_lat is null) = (office_lon is null));
grant update (directory_opt_in,online) on public.gestoria_legal_professionals to authenticated;
create policy professional_own_preferences on public.gestoria_legal_professionals for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- Location and jurisdiction are maintained by a trusted backend after verification.
-- No direct public access; the server must filter verified and opted-in records.
create index legal_professional_directory_idx on public.gestoria_legal_professionals(country,municipality) where verified and directory_opt_in;
commit;
