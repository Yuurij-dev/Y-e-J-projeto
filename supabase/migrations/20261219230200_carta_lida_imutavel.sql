-- Carta lida não pode mais ser alterada, nem por chamadas diretas à API.
-- mark_letter_read é security definer e continua funcionando.
drop policy "só o autor edita" on public.letters;
create policy "só o autor edita, até ser lida" on public.letters
  for update to authenticated
  using (couple_id = (select private.current_couple_id()) and author_id = (select auth.uid()) and read_at is null)
  with check (couple_id = (select private.current_couple_id()) and author_id = (select auth.uid()));
