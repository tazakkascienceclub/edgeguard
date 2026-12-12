-- Skema backend edgeguard.scientaz.id. Sudah diterapkan ke proyek Supabase "Website science"
-- (ref rxfmwgubbmwlyxeefbdk) sebagai migrasi "edgeguard_backend". File ini sebagai catatan/cadangan.

create table if not exists public.edgeguard_testimoni (
  id         bigint generated always as identity primary key,
  nama       text not null check (char_length(btrim(nama)) between 2 and 60),
  peran      text check (peran is null or char_length(peran) <= 60),
  pesan      text not null check (char_length(btrim(pesan)) between 10 and 600),
  bahasa     text not null default 'id' check (bahasa in ('id','en','ar')),
  status     text not null default 'menunggu' check (status in ('menunggu','disetujui','ditolak')),
  created_at timestamptz not null default now()
);
create index if not exists edgeguard_testimoni_status_idx on public.edgeguard_testimoni (status, created_at desc);
alter table public.edgeguard_testimoni enable row level security;
create policy "edgeguard testimoni disetujui dibaca publik" on public.edgeguard_testimoni
  for select to anon, authenticated using (status = 'disetujui');
create policy "edgeguard testimoni kirim sebagai menunggu" on public.edgeguard_testimoni
  for insert to anon, authenticated with check (status = 'menunggu');
revoke all on public.edgeguard_testimoni from anon, authenticated;
grant select (id, nama, peran, pesan, bahasa, created_at) on public.edgeguard_testimoni to anon, authenticated;
grant insert (nama, peran, pesan, bahasa) on public.edgeguard_testimoni to anon, authenticated;

-- Hasil kalkulator ketidakseimbangan fasa (Eq. 1-2 artikel) yang dibagikan pengunjung.
create table if not exists public.edgeguard_cek (
  id         bigint generated always as identity primary key,
  nama       text not null check (char_length(btrim(nama)) between 2 and 60),
  lokasi     text check (lokasi is null or char_length(lokasi) <= 80),
  metode     text not null check (metode in ('I','V')),
  r          numeric(6,1) not null check (r between 0 and 1000),
  s          numeric(6,1) not null check (s between 0 and 1000),
  t          numeric(6,1) not null check (t between 0 and 1000),
  unbalance_persen numeric(6,2) not null check (unbalance_persen between 0 and 200),
  status     text not null check (status in ('ok','warn','crit','skip')),
  tampil     boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists edgeguard_cek_tampil_idx on public.edgeguard_cek (tampil, created_at desc);
alter table public.edgeguard_cek enable row level security;
create policy "edgeguard cek tampil dibaca publik" on public.edgeguard_cek
  for select to anon, authenticated using (tampil);
create policy "edgeguard cek kirim" on public.edgeguard_cek
  for insert to anon, authenticated with check (tampil);
revoke all on public.edgeguard_cek from anon, authenticated;
grant select (id, nama, lokasi, metode, r, s, t, unbalance_persen, status, created_at) on public.edgeguard_cek to anon, authenticated;
grant insert (nama, lokasi, metode, r, s, t, unbalance_persen, status) on public.edgeguard_cek to anon, authenticated;

-- Rem spam: maks. 20 kiriman per tabel per 10 menit.
create or replace function public.edgeguard_batas_kiriman()
returns trigger language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  execute format('select count(*) from public.%I where created_at > now() - interval ''10 minutes''', tg_table_name) into n;
  if n >= 20 then
    raise exception 'Terlalu banyak kiriman, coba lagi beberapa menit lagi' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.edgeguard_batas_kiriman() from public, anon, authenticated;
create trigger edgeguard_testimoni_batas before insert on public.edgeguard_testimoni
  for each row execute function public.edgeguard_batas_kiriman();
create trigger edgeguard_cek_batas before insert on public.edgeguard_cek
  for each row execute function public.edgeguard_batas_kiriman();
