export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

const pad = (n) => String(n).padStart(2, "0");

/** Local calendar date as YYYY-MM-DD, offset by whole days. */
export function isoDate(offsetDays = 0, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO() {
  return isoDate(0);
}

/** Build an ISO timestamp for a local date + HH:MM. */
export function atTime(dateISO, hhmm) {
  const [y, m, d] = dateISO.split("-").map(Number);
  const [hh, mm] = hhmm.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm).toISOString();
}

export function parseDate(dateISO) {
  const [y, m, d] = dateISO.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(dateISO, opts = {}) {
  if (!dateISO) return "—";
  return parseDate(dateISO).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function formatDateLong(dateISO) {
  return formatDate(dateISO, { weekday: "long", month: "long" });
}

/** "14:30" → "2:30 PM" */
export function formatTime(hhmm) {
  if (!hhmm) return "—";
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${pad(m)} ${suffix}`;
}

export function formatTimestamp(iso, { withDate = true } = {}) {
  if (!iso) return "—";
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (!withDate) return time;
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return `${date}, ${time}`;
}

export function relativeDay(dateISO) {
  const today = todayISO();
  if (dateISO === today) return "Today";
  if (dateISO === isoDate(1)) return "Tomorrow";
  if (dateISO === isoDate(-1)) return "Yesterday";
  return formatDate(dateISO);
}

export function minutesBetween(fromISO, toISO = new Date().toISOString()) {
  return Math.max(0, Math.round((new Date(toISO) - new Date(fromISO)) / 60000));
}

export function formatDuration(mins) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function initials(name = "") {
  return name
    .replace(/^(Sen\.|Hon\.|Engr\.|Dr\.|Sgt\.|Insp\.|Cpl\.|ASP|Mrs\.|Mr\.)\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

/** Normalise for search: lowercase, strip accents and punctuation. */
export function normalise(s = "") {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Every query token must prefix-match some token of the haystack. */
export function matches(haystack, query) {
  const q = normalise(query);
  if (!q) return true;
  const words = normalise(haystack).split(" ");
  return q.split(" ").every((t) => words.some((w) => w.startsWith(t)));
}

/** Nigerian mobile number formatting: 08034125567 / +2348034125567 → +234 803 412 5567 */
export function formatPhone(raw = "") {
  const digits = raw.replace(/\D/g, "");
  let local = digits;
  if (digits.startsWith("234")) local = digits.slice(3);
  else if (digits.startsWith("0")) local = digits.slice(1);
  if (local.length !== 10) return raw;
  return `+234 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

export function isValidNigerianPhone(raw = "") {
  const digits = raw.replace(/\D/g, "");
  return /^(0[789][01]\d{8}|234[789][01]\d{8})$/.test(digits);
}
