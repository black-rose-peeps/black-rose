import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ScrollText,
  Shield,
  Trophy,
  UserCheck,
  Users,
  Gamepad2,
} from "lucide-react";

export type AdminNavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
  showsPendingApplications?: boolean;
};

export const ADMIN_NAVIGATION: AdminNavItem[] = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { name: "Tournaments", href: "/admin/tournaments", icon: Trophy },
  { name: "Members", href: "/admin/users", icon: Shield, showsPendingApplications: true },
  { name: "Teams", href: "/admin/teams", icon: Users },
  { name: "Participants", href: "/admin/participants", icon: UserCheck },
  { name: "Audit Log", href: "/admin/audit-log", icon: ScrollText },
  { name: "Games", href: "/admin/games", icon: Gamepad2 },
];

export function isAdminNavActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
