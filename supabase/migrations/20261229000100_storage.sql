-- Private photo bucket (machine and check-in photos). Files live under <user id>/... and are read through signed URLs.
insert into storage.buckets (id, name, public) values ('photos', 'photos', false) on conflict (id) do nothing;

create policy photos_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy photos_owner_write on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy photos_owner_update on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
-- A partner reads a photo only while the owner shares.
create policy photos_partner_read on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.can_read(((storage.foldername(name))[1])::uuid));
