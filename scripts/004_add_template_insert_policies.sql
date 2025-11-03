-- Allow anyone to create templates (no auth required for demo)
create policy "Anyone can create templates"
  on public.templates for insert
  with check (true);

-- Allow anyone to create template items
create policy "Anyone can create template items"
  on public.template_items for insert
  with check (true);

-- Allow anyone to update templates
create policy "Anyone can update templates"
  on public.templates for update
  using (true);

-- Allow anyone to update template items
create policy "Anyone can update template items"
  on public.template_items for update
  using (true);
