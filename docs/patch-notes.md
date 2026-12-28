# Patch notes

## Discord game membership — local/Dev, not activated in production

- Save a valid IGN and apply: members already holding the matching Discord game role can be accepted immediately.
- Later role changes can update Discord-managed memberships without replacing character details or Main Game.
- Manual admin decisions, Leave/Withdraw and existing acceptance history are respected; failed Discord checks do not revoke memberships.
- Requires the additional SQL and explicit activation in [the Discord rollout guide](discord-game-membership-automation.md).

## Game applications — unreleased

- **Waiting applications:** the admin menu shows how many game applications need a decision. **Members → Game Membership** lists them per game, longest wait first; choosing one opens that game's applicants. Inactive games are not counted.
- **Automatic approval for Petit Planet and Guild Wars 2** (the "Wayfinder" role): off until the SQL in [the Discord rollout guide](discord-game-membership-automation.md#adding-petit-planet-and-guild-wars-2) is run.

## Game pages and game browser — unreleased

- **Game pages:** each active game has its own page at `/games/<slug>` with its player count, teams, tournaments, guilds and servers. Only the number of players is public, never who they are.
- **Player count:** the larger of two totals, refreshed every few minutes: people holding the game's Discord role, or accepted members plus team players on the website (each person once). New games link themselves to the Discord role with the same name, display name or slug (case, spaces, punctuation and emoji are ignored); allow about five minutes. A game with no matching role, or several, shows no count (currently Teamfight Tactics). Roles named differently are linked in `src/features/games/server/discord-player-roles.server.ts`. None of these links approve memberships.
- **Game browser:** the homepage shows five games. The "+N" button opens a searchable list of all of them.
- No new SQL. The player count needs a `SUPABASE_SERVICE_ROLE_KEY` from the same project as `VITE_SUPABASE_URL`; otherwise the count is hidden. Discord totals also need `DISCORD_BOT_TOKEN` and `DISCORD_GUILD_ID`; without them only website players are counted.

## Game profiles & memberships — unreleased

### New

- **My Games:** save your in-game identity, role and character details for each game.
- **Independent Main Game:** choose your preferred game without changing your other profiles or memberships.
- **Game memberships:** apply to a game community and track your status. Admins can review applications and manage each game's roster.
- **Acceptance notifications:** receive an in-app notification when your game application is accepted.
- **Public game affiliations:** show accepted memberships on profiles that allow public viewing. Profile links now use `/br/{slug}`; old links still redirect.
- **WoW Forever launch page:** view the Facebook announcement, a simple countdown and joining details. After launch the overlay opens the WoW Forever game page.

### Improved

- Clearer **Overview → My Games → Teams** dashboard navigation.
- Smoother profile editing, scroll behavior and unsaved-change protection.
- Game membership status refreshes without discarding profile drafts.
- Subtle expand/collapse for longer identity lists and more consistent card sizing.
- Searchable admin filters, member details and CSV exports.
- Inactive games stay out of current selections without deleting saved data or team/tournament history.
- Shared data reads reduce duplicate requests across dashboards, teams, tournaments and notifications.
- Game administration and profile/membership changes use server-verified sessions.

### Before production

Apply the foundation database changes using [the SQL rollout guide](main-production-sql-rollout.md). Do not copy Dev data into Prod. The optional Discord integration above has a separate additional migration and deployment gate; merging website code does not activate it.
