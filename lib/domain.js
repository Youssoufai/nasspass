/**
 * Domain rules for NassPass. Pure functions: (state, actor, input) → new state.
 * They throw DomainError when a product rule would be broken, so every screen
 * gets the same enforcement. Swapping localStorage for Supabase means replacing
 * the persistence in lib/store.js; these rules move to RPCs / RLS unchanged.
 */
import { can } from "./permissions";
import { formatPhone, isValidNigerianPhone, todayISO, uid } from "./utils";

export class DomainError extends Error {
  constructor(message) {
    super(message);
    this.name = "DomainError";
  }
}

function assert(condition, message) {
  if (!condition) throw new DomainError(message);
}

function audit(state, actor, action, visit, details) {
  const entry = {
    id: uid("aud"),
    at: new Date().toISOString(),
    actorId: actor.id,
    action,
    visitId: visit?.id ?? null,
    visitRef: visit?.ref ?? null,
    subject: visit?.fullName ?? null,
    postId: visit?.pass?.postId ?? visit?.postId ?? actor.postId ?? null,
    details,
  };
  return { ...state, audit: [...state.audit, entry] };
}

function adminAudit(state, actor, action, subject, details) {
  return {
    ...state,
    audit: [
      ...state.audit,
      { id: uid("aud"), at: new Date().toISOString(), actorId: actor.id, action, visitId: null, visitRef: null, subject, postId: null, details },
    ],
  };
}

function replaceVisit(state, visit) {
  return { ...state, visits: state.visits.map((v) => (v.id === visit.id ? visit : v)) };
}

function findVisit(state, id) {
  const v = state.visits.find((x) => x.id === id);
  assert(v, "Visitor record not found.");
  return v;
}

function nextRef(state) {
  const max = state.visits.reduce((m, v) => Math.max(m, Number(v.ref.split("-")[1]) || 0), 24100);
  return `NP-${max + 1}`;
}

/** Unique, human-readable pass number: NASS-YYMMDD-NNNN. Collision-checked. */
export function generatePassNumber(state, now = new Date()) {
  const prefix = state.settings.passPrefix || "NASS";
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const taken = new Set(state.visits.map((v) => v.pass?.number).filter(Boolean));
  for (let i = 0; i < 50; i++) {
    const n = String(Math.floor(1000 + Math.random() * 9000));
    const candidate = `${prefix}-${y}${m}${d}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
  throw new DomainError("Could not allocate a unique pass number. Try again.");
}

function validateRegistration(state, input) {
  const errors = {};
  if (!input.fullName?.trim() || input.fullName.trim().split(/\s+/).length < 2)
    errors.fullName = "Enter the visitor's first and last name.";
  if (!isValidNigerianPhone(input.phone || "")) errors.phone = "Enter a valid Nigerian mobile number, e.g. 0803 123 4567.";
  if (!input.hostName?.trim()) errors.hostName = "Who is the visitor here to see?";
  if (!input.purpose) errors.purpose = "Select the purpose of the visit.";
  if (!input.date) errors.date = "Select the expected visit date.";
  else if (input.date < todayISO()) errors.date = "Visit date cannot be in the past.";
  if (!input.time) errors.time = "Select the expected arrival time.";
  if (input.postId && !state.posts.find((p) => p.id === input.postId && p.active))
    errors.postId = "That security post is not active.";
  return errors;
}

export function validateVisitInput(state, input) {
  return validateRegistration(state, input);
}

export function registerVisitor(state, actor, input) {
  assert(can(actor, "visitor.register"), "Only authorised legislative staff can register visitors.");
  const errors = validateRegistration(state, input);
  assert(Object.keys(errors).length === 0, Object.values(errors)[0]);
  const now = new Date().toISOString();
  const visit = {
    id: uid("vis"),
    ref: nextRef(state),
    fullName: input.fullName.trim().replace(/\s+/g, " "),
    phone: formatPhone(input.phone),
    organisation: input.organisation?.trim() || null,
    officeId: actor.officeId,
    hostName: input.hostName.trim(),
    purpose: input.purpose,
    notes: input.notes?.trim() || "",
    date: input.date,
    time: input.time,
    postId: input.postId || null,
    status: "expected",
    registeredBy: actor.id,
    registeredAt: now,
    updatedAt: now,
    verification: null,
    pass: null,
    checkInAt: null,
    checkOutAt: null,
    checkedOutBy: null,
    cancellation: null,
  };
  let next = { ...state, visits: [...state.visits, visit] };
  next = audit(next, actor, "visitor.registered", visit, `Registered for ${visit.date} ${visit.time}`);
  return { state: next, visit };
}

export function updateVisitor(state, actor, id, input) {
  assert(can(actor, "visitor.update"), "You do not have permission to update registrations.");
  const v = findVisit(state, id);
  assert(v.officeId === actor.officeId, "You can only update visitors registered by your office.");
  assert(v.status === "expected", "Only registrations that are still expected can be updated.");
  const merged = { ...v, ...input };
  const errors = validateRegistration(state, merged);
  assert(Object.keys(errors).length === 0, Object.values(errors)[0]);
  const changed = ["fullName", "phone", "organisation", "hostName", "purpose", "date", "time", "postId", "notes"].filter(
    (k) => (input[k] ?? null) !== (v[k] ?? null) && k in input,
  );
  const updated = {
    ...merged,
    fullName: merged.fullName.trim(),
    phone: formatPhone(merged.phone),
    organisation: merged.organisation?.trim() || null,
    postId: merged.postId || null,
    updatedAt: new Date().toISOString(),
  };
  let next = replaceVisit(state, updated);
  next = audit(next, actor, "visitor.updated", updated, changed.length ? `Changed: ${changed.join(", ")}` : "No field changes");
  return { state: next, visit: updated };
}

export function cancelVisitor(state, actor, id, reason) {
  assert(can(actor, "visitor.cancel"), "You do not have permission to cancel registrations.");
  const v = findVisit(state, id);
  if (actor.role === "staff") assert(v.officeId === actor.officeId, "You can only cancel visitors registered by your office.");
  assert(v.status === "expected", v.status === "cancelled" ? "This registration is already cancelled." : "A visitor who has arrived cannot be cancelled.");
  const at = new Date().toISOString();
  const updated = { ...v, status: "cancelled", cancellation: { at, by: actor.id, reason: reason?.trim() || "No reason given" }, updatedAt: at };
  let next = replaceVisit(state, updated);
  next = audit(next, actor, "visitor.cancelled", updated, updated.cancellation.reason);
  return { state: next, visit: updated };
}

/**
 * Why this visitor cannot be admitted right now, or null if they can.
 * Shown on the verification screen before the officer acts.
 */
export function admissionBlocker(state, actor, v) {
  if (!v) return "Record not found.";
  if (v.status === "cancelled") return "This registration was cancelled by the host office. Do not admit.";
  if (v.status === "checked_in") return "This visitor is already checked in.";
  if (v.status === "checked_out") return "This visit is complete. The visitor must be registered again for a new visit.";
  const today = todayISO();
  if (state.settings.sameDayAdmissionOnly) {
    if (v.date > today) return `This visitor is expected on a later date. They cannot be admitted today.`;
    if (v.date < today) return "This registration has expired. The host office must register the visitor again.";
  }
  if (state.settings.restrictOfficersToPost && actor?.role === "security" && v.postId && v.postId !== actor.postId) {
    const post = state.posts.find((p) => p.id === v.postId);
    return `This visitor is assigned to ${post?.name ?? "another post"}. Direct them to the correct entrance.`;
  }
  return null;
}

export function admitVisitor(state, actor, id, verification) {
  assert(can(actor, "visit.admit"), "Only security personnel can approve entry.");
  assert(actor.postId, "You must be assigned to a security post to admit visitors.");
  const v = findVisit(state, id);
  assert(v.registeredBy !== actor.id, "You cannot admit a visitor you registered.");
  const blocker = admissionBlocker(state, actor, v);
  assert(!blocker, blocker);
  if (state.settings.requireIdCheck) {
    assert(verification?.idType, "Record the type of identification presented.");
    assert(/^\w{4}$/.test(verification?.idLast4 || ""), "Enter the last 4 characters of the ID number.");
    assert(verification?.confirmed, "Confirm that the visitor's identity matches the registration.");
  }
  const now = new Date();
  const at = now.toISOString();
  const passNumber = generatePassNumber(state, now);
  const updated = {
    ...v,
    status: "checked_in",
    verification: { idType: verification.idType, idLast4: verification.idLast4.toUpperCase(), by: actor.id, at },
    pass: { number: passNumber, issuedAt: at, issuedBy: actor.id, postId: actor.postId },
    checkInAt: at,
    updatedAt: at,
  };
  const postName = state.posts.find((p) => p.id === actor.postId)?.name;
  let next = replaceVisit(state, updated);
  next = audit(next, actor, "visit.verified", updated, `Identity verified (${verification.idType}, ••${updated.verification.idLast4})`);
  next = audit(next, actor, "visit.admitted", updated, `Entry approved at ${postName}`);
  next = audit(next, actor, "pass.issued", updated, `Pass ${passNumber} issued`);
  return { state: next, visit: updated };
}

export function checkOutVisitor(state, actor, id) {
  assert(can(actor, "visit.checkout"), "Only security personnel can record a visitor's exit.");
  const v = findVisit(state, id);
  assert(v.status === "checked_in", "Only visitors who are currently inside can be checked out.");
  const at = new Date().toISOString();
  const updated = { ...v, status: "checked_out", checkOutAt: at, checkedOutBy: actor.id, updatedAt: at };
  let next = replaceVisit(state, updated);
  next = audit(next, actor, "visit.checked_out", updated, `Exit recorded at ${state.posts.find((p) => p.id === actor.postId)?.name ?? "post"}, pass ${v.pass.number} returned`);
  return { state: next, visit: updated };
}

// ── Administration ─────────────────────────────────────────────────────────

export function saveUser(state, actor, input) {
  assert(can(actor, "admin.users"), "You do not have permission to manage users.");
  assert(input.name?.trim(), "Enter the user's full name.");
  assert(/\S+@\S+\.\S+/.test(input.email || ""), "Enter a valid email address.");
  assert(["staff", "security", "admin"].includes(input.role), "Select a role.");
  if (input.role === "staff") assert(input.officeId, "Staff users must belong to an office.");
  if (input.role === "security") assert(input.postId, "Security officers must be assigned to a post.");
  const dup = state.users.find((u) => u.email.toLowerCase() === input.email.toLowerCase() && u.id !== input.id);
  assert(!dup, "A user with that email already exists.");
  const clean = {
    ...input,
    name: input.name.trim(),
    officeId: input.role === "staff" ? input.officeId : undefined,
    postId: input.role === "security" ? input.postId : undefined,
  };
  if (input.id) {
    assert(!(input.id === actor.id && input.status !== "active"), "You cannot suspend your own account.");
    const before = state.users.find((u) => u.id === input.id);
    const next = { ...state, users: state.users.map((u) => (u.id === input.id ? { ...u, ...clean } : u)) };
    const what = before.role !== clean.role ? `Role changed ${before.role} → ${clean.role}` : before.status !== clean.status ? `Status set to ${clean.status}` : "Profile updated";
    return adminAudit(next, actor, "user.updated", clean.name, what);
  }
  const user = { ...clean, id: uid("usr"), status: clean.status || "active" };
  return adminAudit({ ...state, users: [...state.users, user] }, actor, "user.created", user.name, `Created as ${user.role}`);
}

export function savePost(state, actor, input) {
  assert(can(actor, "admin.posts"), "You do not have permission to manage security posts.");
  assert(input.name?.trim(), "Enter a post name.");
  assert(input.code?.trim(), "Enter a short post code.");
  if (input.id) {
    const next = { ...state, posts: state.posts.map((p) => (p.id === input.id ? { ...p, ...input } : p)) };
    return adminAudit(next, actor, "post.updated", input.name, input.active ? "Post active" : "Post deactivated");
  }
  const post = { ...input, id: uid("pst"), code: input.code.toUpperCase(), active: true };
  return adminAudit({ ...state, posts: [...state.posts, post] }, actor, "post.created", post.name, post.location || "");
}

export function saveOffice(state, actor, input) {
  assert(can(actor, "admin.offices"), "You do not have permission to manage offices.");
  assert(input.name?.trim(), "Enter the office name.");
  if (input.id) {
    const next = { ...state, offices: state.offices.map((o) => (o.id === input.id ? { ...o, ...input } : o)) };
    return adminAudit(next, actor, "office.updated", input.name, "Office details updated");
  }
  const office = { ...input, id: uid("off"), active: true };
  return adminAudit({ ...state, offices: [...state.offices, office] }, actor, "office.created", office.name, office.chamber);
}

export function saveSettings(state, actor, settings) {
  assert(can(actor, "admin.settings"), "You do not have permission to change configuration.");
  const changed = Object.keys(settings).filter((k) => JSON.stringify(settings[k]) !== JSON.stringify(state.settings[k]));
  const next = { ...state, settings: { ...state.settings, ...settings } };
  return adminAudit(next, actor, "settings.updated", "System configuration", changed.length ? `Changed: ${changed.join(", ")}` : "No changes");
}

export const AUDIT_LABELS = {
  "visitor.registered": "Registered visitor",
  "visitor.updated": "Updated registration",
  "visitor.cancelled": "Cancelled registration",
  "visit.verified": "Verified identity",
  "visit.admitted": "Approved entry",
  "pass.issued": "Issued pass",
  "visit.checked_out": "Recorded exit",
  "user.created": "Created user",
  "user.updated": "Updated user",
  "post.created": "Created security post",
  "post.updated": "Updated security post",
  "office.created": "Created office",
  "office.updated": "Updated office",
  "settings.updated": "Changed configuration",
  "session.login": "Signed in",
};
