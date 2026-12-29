-- An optional logo, shown beside the name at the top of every public page.
alter table site add column logo_id uuid references files(id) on delete set null;

-- MISFIT's own look is no longer offered. Sites that used it move to the Editorial defaults.
alter table site alter column theme set default 'editorial', alter column palette set default 'ink', alter column font set default 'classic';
update site set
  theme = case theme when 'misfit' then 'editorial' else theme end,
  palette = case palette when 'brick' then 'ink' else palette end,
  font = case when font <> 'modern' then font when theme = 'gallery' then 'friendly' else 'classic' end;
