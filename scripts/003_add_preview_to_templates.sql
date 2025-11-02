-- Add preview_image_url column to templates table
alter table public.templates
add column if not exists preview_image_url text;
