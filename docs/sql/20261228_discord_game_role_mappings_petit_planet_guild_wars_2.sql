-- Lets two more Discord roles approve game applications automatically:
--   Petit Planet  "Petit Planet"  1579884492540084234
--   Guild Wars 2  "Wayfinder"     1481221510101209138
--
-- BEFORE RUNNING
--   1. Requires 20261021 expand + 20261022 ordering.
--   2. Deploy the website and the discord-sync Worker with both roles in DISCORD_GAME_ROLE_MAPPINGS
--      first. That list is what stops a deleted Discord role from looking like every member lost it.
-- EFFECT
--   Members already Applying who hold the role become Accepted at the next Discord sync. From then
--   on, losing the role makes a member accepted this way Inactive. Nobody else changes.
-- Safe to run again: existing links are left as they are, including disabled ones.
-- TO STOP (accepted members stay accepted):
--   update public.discord_game_role_mappings set enabled=false
--   where role_id in ('1579884492540084234','1481221510101209138');
begin;
set local lock_timeout = '5s';
do $$
declare seed record; ids uuid[]; guild constant text:='1193921905795792906';
begin
 for seed in select * from (values
 ('1579884492540084234',array['petit-planet','Petit Planet']),
 ('1481221510101209138',array['guild-wars-2','Guild Wars 2'])
 ) s(role_id,aliases) loop
  select array_agg(distinct g.id) into ids from public.games g
  where exists(select 1 from unnest(public.game_membership_aliases(g.name,g.display_name,g.slug)) a,
   unnest(seed.aliases) b where public.game_membership_key(a)=public.game_membership_key(b));
  if coalesce(cardinality(ids),0)<>1 then
   raise exception 'Missing or ambiguous Discord game catalog mapping for role %',seed.role_id using errcode='22023';
  end if;
  if exists(select 1 from public.discord_game_role_mappings d
   where d.guild_id=guild and d.role_id=seed.role_id and d.game_id=ids[1]) then continue; end if;
  -- A different existing link for this role or game fails on the table's unique keys.
  insert into public.discord_game_role_mappings(guild_id,role_id,game_id) values(guild,seed.role_id,ids[1]);
 end loop;
end $$;
commit;

-- Expect nine rows, all enabled.
select g.display_name,d.role_id,d.enabled from public.discord_game_role_mappings d
 join public.games g on g.id=d.game_id where d.guild_id='1193921905795792906' order by g.display_name;
