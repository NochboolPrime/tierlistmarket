-- Create templates table
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_at timestamp with time zone default now(),
  is_public boolean default true
);

-- Create template_items table (images for templates)
create table if not exists public.template_items (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references public.templates(id) on delete cascade,
  image_url text not null,
  name text,
  created_at timestamp with time zone default now()
);

-- Create tier_lists table (user-created tier lists)
create table if not exists public.tier_lists (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references public.templates(id) on delete cascade,
  name text not null,
  created_at timestamp with time zone default now(),
  is_public boolean default true
);

-- Create tier_ranks table (custom rank names for tier lists)
create table if not exists public.tier_ranks (
  id uuid primary key default gen_random_uuid(),
  tier_list_id uuid references public.tier_lists(id) on delete cascade,
  rank_key text not null, -- 'S', 'A', 'B', 'C', 'D', 'F'
  rank_name text not null,
  rank_color text not null,
  rank_order integer not null,
  unique(tier_list_id, rank_key)
);

-- Create tier_list_items table (items placed in tiers)
create table if not exists public.tier_list_items (
  id uuid primary key default gen_random_uuid(),
  tier_list_id uuid references public.tier_lists(id) on delete cascade,
  template_item_id uuid references public.template_items(id) on delete cascade,
  rank_key text, -- null means unranked
  position integer default 0,
  created_at timestamp with time zone default now()
);

-- Enable RLS on all tables
alter table public.templates enable row level security;
alter table public.template_items enable row level security;
alter table public.tier_lists enable row level security;
alter table public.tier_ranks enable row level security;
alter table public.tier_list_items enable row level security;

-- Public read access for templates and template_items
create policy "Anyone can view public templates"
  on public.templates for select
  using (is_public = true);

create policy "Anyone can view template items"
  on public.template_items for select
  using (true);

-- Public read access for tier lists
create policy "Anyone can view public tier lists"
  on public.tier_lists for select
  using (is_public = true);

create policy "Anyone can view tier ranks"
  on public.tier_ranks for select
  using (true);

create policy "Anyone can view tier list items"
  on public.tier_list_items for select
  using (true);

-- Allow anyone to create tier lists (no auth required for demo)
create policy "Anyone can create tier lists"
  on public.tier_lists for insert
  with check (true);

create policy "Anyone can create tier ranks"
  on public.tier_ranks for insert
  with check (true);

create policy "Anyone can create tier list items"
  on public.tier_list_items for insert
  with check (true);

create policy "Anyone can update tier list items"
  on public.tier_list_items for update
  using (true);

create policy "Anyone can update tier ranks"
  on public.tier_ranks for update
  using (true);
