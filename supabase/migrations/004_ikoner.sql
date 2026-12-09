-- =====================================================================
-- Familjelistan: egen ikon (emoji) per lista
-- Kör hela filen en gång i Supabase: SQL Editor -> New query -> Run.
--
-- icon tom = standardikonen för listans typ (🛒 eller ✅).
-- Längden begränsas så att kolumnen bara rymmer en emoji, inte en roman.
-- =====================================================================

alter table public.lists
  add column icon text check (icon is null or char_length(icon) <= 16);
