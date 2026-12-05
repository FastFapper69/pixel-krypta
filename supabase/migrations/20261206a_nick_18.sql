-- 13d: přezdívka až 18 znaků (hráč chtěl „Hráč bez přezdívky“, vešlo se jen 16). Klient hlídá NICK_MAX=18.
-- Starší klient pořád pustí jen 16, takže změna je zpětně kompatibilní.
alter table public.profiles drop constraint if exists profiles_nick_check;
alter table public.profiles add constraint profiles_nick_check check (char_length(nick) between 2 and 18);
