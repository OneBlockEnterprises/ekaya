-- Create a profile automatically when someone signs up
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, phone) values (new.id, new.phone) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Preview mode: prototype listings (sample_data) are visible, labelled "Mfano" in the app.
-- To hide them, drop this policy:  drop policy "sample preview" on listings;
create policy "sample preview" on listings for select using (sample_data);
