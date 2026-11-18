-- Roles
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (auth.uid() = user_id);

-- First account ever created becomes the admin (the platform owner)
create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created_assign_admin
  after insert on auth.users
  for each row execute function public.assign_first_admin();

-- Resources catalogue
create table public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  url text not null,
  kind text not null default 'canva' check (kind in ('canva', 'drive', 'other')),
  level text not null,
  skill text not null,
  created_at timestamptz not null default now()
);
grant select on public.resources to anon, authenticated;
grant insert, update, delete on public.resources to authenticated;
grant all on public.resources to service_role;
alter table public.resources enable row level security;

create policy "Anyone can view resources" on public.resources
  for select to anon, authenticated using (true);
create policy "Admins can add resources" on public.resources
  for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update resources" on public.resources
  for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete resources" on public.resources
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create index resources_level_skill_idx on public.resources (level, skill);

-- Drive folder per level
create table public.level_folders (
  level text primary key,
  drive_url text,
  updated_at timestamptz not null default now()
);
grant select on public.level_folders to anon, authenticated;
grant insert, update on public.level_folders to authenticated;
grant all on public.level_folders to service_role;
alter table public.level_folders enable row level security;

create policy "Anyone can view level folders" on public.level_folders
  for select to anon, authenticated using (true);
create policy "Admins can add level folders" on public.level_folders
  for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update level folders" on public.level_folders
  for update to authenticated using (public.has_role(auth.uid(), 'admin'));

insert into public.level_folders (level) values
  ('starters'), ('movers'), ('flyers'), ('ket'), ('pet'), ('fce'), ('cae'), ('cpe');