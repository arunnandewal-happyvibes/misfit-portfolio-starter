create table admin (
  id integer primary key check (id = 1),
  email text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table sessions (
  token_hash text primary key,
  expires_at timestamptz not null
);

create table rate_limits (
  key text primary key,
  count integer not null,
  reset_at timestamptz not null
);

create table files (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mime text not null,
  size integer not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

create table site (
  id integer primary key check (id = 1),
  setup_done boolean not null default false,
  tool text not null default 'copilot',
  theme text not null default 'misfit',
  palette text not null default 'brick',
  font text not null default 'modern',
  accent text not null default '',
  name text not null default '',
  headline text not null default '',
  bio text not null default '',
  target_role text not null default '',
  availability text not null default '',
  location text not null default '',
  email text not null default '',
  show_email boolean not null default false,
  linkedin text not null default '',
  github text not null default '',
  website text not null default '',
  avatar_id uuid references files(id) on delete set null,
  resume_id uuid references files(id) on delete set null,
  resume_public boolean not null default false,
  proof jsonb not null default '[]',
  skills jsonb not null default '[]',
  experience jsonb not null default '[]',
  education jsonb not null default '[]',
  hidden_sections jsonb not null default '[]'
);
insert into site (id) values (1);

create table items (
  id uuid primary key default gen_random_uuid(),
  section text not null,
  slug text not null,
  title text not null,
  summary text not null default '',
  body text not null default '',
  link text not null default '',
  cover_id uuid references files(id) on delete set null,
  gallery jsonb not null default '[]',
  attachments jsonb not null default '[]',
  meta jsonb not null default '{}',
  published boolean not null default false,
  featured boolean not null default false,
  position double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (section, slug)
);
create index items_public on items (section, published, position);

create table pitches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  company text not null,
  role text not null default '',
  note text not null default '',
  item_ids jsonb not null default '[]',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
