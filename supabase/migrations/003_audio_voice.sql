-- Part 6: Add optional voice message / custom audio URL to letters.
alter table public.letters
  add column if not exists audio_url text;
