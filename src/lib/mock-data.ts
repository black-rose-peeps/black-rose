/**
 * Shared domain types for tournaments and registrations.
 * Data is loaded from Supabase services — no static mock records here.
 */

import type { PrizeTier } from "@/features/tournaments/types";
import type { ParticipationType, WwmMode } from "@/features/tournaments/types/participation";

export type TournamentStatus =
  "Draft" | "Registration Open" | "Registration Closed" | "Live" | "Completed" | "Archived";

export interface MockTournament {
  id: string;
  name: string;
  game: string;
  /** Foreign key to the games table; older rows may not have one. */
  gameId?: string;
  status: TournamentStatus;
  prizePool: string;
  prizeBreakdown?: PrizeTier[];
  startDate: string;
  registrationDeadline: string;
  teamsRegistered: number;
  teamCap: number;
  format: string;
  region: string;
  participationType: ParticipationType;
  wwmMode?: WwmMode | null;
  /** Public summary for the tournament detail hero (max 280 characters). */
  description?: string | null;
  /** Optional link to the full official ruleset for this event. */
  rulesUrl?: string | null;
  /** Game header image URL from games table */
  tournamentHeaderImage?: string | null;
  /** Game color class from games table */
  gameColorClass?: string | null;
  /** Game accent class from games table */
  gameAccentClass?: string | null;
}

export interface MockPlayer {
  ign: string;
  role: string;
  discord: string;
  profileSlug?: string;
}

export interface MockTeam {
  id: string;
  /** Links to admin roster `Team.id` when registered from the Teams pipeline. */
  rosterTeamId?: string;
  /** Direct member registration for solo tournaments. */
  memberUserId?: string;
  name: string;
  tag: string;
  captain: string;
  members: MockPlayer[];
  registrationDate: string;
  /** When status last changed (approve/reject), when available from the database. */
  statusUpdatedAt?: string;
  status: "Pending" | "Approved" | "Rejected" | "Previously Competed";
  tournamentId: string;
  history: string[];
}

export interface MockUser {
  id: string;
  username: string;
  email: string;
  role: "User" | "Tournament Admin" | "Super Admin";
  registrationDate: string;
  status: "Active" | "Suspended" | "Banned";
}
