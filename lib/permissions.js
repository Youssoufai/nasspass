/**
 * Role-based access control. Every mutating action in lib/domain.js checks a
 * permission here, so the rules hold regardless of which screen calls them.
 * The same matrix is shown (read-only) on the admin Roles & Permissions screen.
 */

export const ROLES = {
  staff: {
    label: "Legislative Staff",
    short: "Staff",
    home: "/staff",
    description: "Registers expected visitors on behalf of an office.",
  },
  security: {
    label: "Security Officer",
    short: "Security",
    home: "/security",
    description: "Verifies visitors, approves entry, issues passes and records exits.",
  },
  admin: {
    label: "System Administrator",
    short: "Admin",
    home: "/admin",
    description: "Manages users, offices, posts and configuration. Reviews audit logs.",
  },
};

export const PERMISSIONS = [
  { key: "visitor.register", label: "Register expected visitors", group: "Visitors" },
  { key: "visitor.update", label: "Update a registration (own office)", group: "Visitors" },
  { key: "visitor.cancel", label: "Cancel a registration", group: "Visitors" },
  { key: "visitor.view.office", label: "View own office's visitors", group: "Visitors" },
  { key: "visitor.view.post", label: "View visitors for assigned post", group: "Visitors" },
  { key: "visitor.view.all", label: "View all visitors", group: "Visitors" },
  { key: "visit.verify", label: "Verify visitor identity", group: "Access control" },
  { key: "visit.admit", label: "Approve entry and issue pass", group: "Access control" },
  { key: "visit.checkout", label: "Record visitor exit", group: "Access control" },
  { key: "admin.users", label: "Manage users and roles", group: "Administration" },
  { key: "admin.offices", label: "Manage offices", group: "Administration" },
  { key: "admin.posts", label: "Manage security posts", group: "Administration" },
  { key: "admin.settings", label: "Change system configuration", group: "Administration" },
  { key: "audit.view", label: "View audit logs", group: "Administration" },
  { key: "reports.view", label: "View activity reports", group: "Administration" },
];

const MATRIX = {
  staff: ["visitor.register", "visitor.update", "visitor.cancel", "visitor.view.office"],
  security: ["visitor.view.post", "visit.verify", "visit.admit", "visit.checkout"],
  admin: [
    "visitor.cancel",
    "visitor.view.all",
    "admin.users",
    "admin.offices",
    "admin.posts",
    "admin.settings",
    "audit.view",
    "reports.view",
  ],
};

export function roleHas(role, permission) {
  return MATRIX[role]?.includes(permission) ?? false;
}

export function can(user, permission) {
  if (!user || user.status !== "active") return false;
  return roleHas(user.role, permission);
}

/** Which visit records a user is allowed to see. */
export function visibleVisits(user, visits) {
  if (!user) return [];
  if (can(user, "visitor.view.all")) return visits;
  if (can(user, "visitor.view.office")) return visits.filter((v) => v.officeId === user.officeId);
  if (can(user, "visitor.view.post"))
    return visits.filter((v) => !v.postId || v.postId === user.postId || v.pass?.postId === user.postId);
  return [];
}
