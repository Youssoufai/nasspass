import {
  BarChart3,
  Building2,
  ClipboardList,
  DoorOpen,
  FileClock,
  History,
  LayoutDashboard,
  ScanSearch,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";

export const NAV = {
  staff: [
    { href: "/staff", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/staff/register", label: "Register Visitor", icon: UserPlus },
    { href: "/staff/visitors", label: "Visitors", icon: UsersRound },
    { href: "/staff/history", label: "Visit History", icon: History },
    { href: "/staff/settings", label: "Settings", icon: Settings },
  ],
  security: [
    { href: "/security", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/security/verify", label: "Verify Visitor", icon: ScanSearch },
    { href: "/security/expected", label: "Expected Visitors", icon: ClipboardList },
    { href: "/security/active", label: "Active Visits", icon: DoorOpen },
    { href: "/security/history", label: "Visit History", icon: History },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/offices", label: "Offices", icon: Building2 },
    { href: "/admin/posts", label: "Security Posts", icon: ShieldCheck },
    { href: "/admin/visitors", label: "Visitors", icon: UsersRound },
    { href: "/admin/reports", label: "Reports", icon: BarChart3 },
    { href: "/admin/audit", label: "Audit Logs", icon: FileClock },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ],
};
