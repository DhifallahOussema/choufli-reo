-- /admin community moderation: admins (public.is_admin()) can read, moderate, answer and delete every community post.
-- Additive only: existing visitor policies are untouched. Undo with the three `drop policy` lines at the bottom.
create policy "admins read all posts" on public.community_posts
  for select to authenticated using (public.is_admin());
create policy "admins moderate posts" on public.community_posts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete posts" on public.community_posts
  for delete to authenticated using (public.is_admin());

-- Undo:
-- drop policy "admins read all posts" on public.community_posts;
-- drop policy "admins moderate posts" on public.community_posts;
-- drop policy "admins delete posts" on public.community_posts;
