"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { useLookups } from "@/lib/store";
import { AUDIT_LABELS } from "@/lib/domain";
import { cn, formatTimestamp, matches, todayISO } from "@/lib/utils";
import { Input, Segmented, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { STATUS } from "@/components/ui/Badge";

export function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function firstName(name = "") {
  return name.replace(/^(Sen\.|Hon\.|Engr\.|Dr\.|Sgt\.|Insp\.|Cpl\.)\s+/, "").split(" ")[0];
}

export function byDateTime(a, b) {
  return a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date);
}

export function byDateTimeDesc(a, b) {
  return -byDateTime(a, b);
}

/** Searchable text for a visit, including host office and pass number. */
export function useVisitSearch(visits, query) {
  const { officeName } = useLookups();
  return useMemo(
    () => visits.filter((v) => matches([v.fullName, v.organisation, v.hostName, officeName(v.officeId), v.ref, v.pass?.number, v.phone].filter(Boolean).join(" "), query)),
    [visits, query, officeName],
  );
}

/** Search + status + date-scope filter bar used by visitor lists. */
export function useVisitFilters(visits, { defaultScope = "all", defaultStatus = "all" } = {}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(defaultStatus);
  const [scope, setScope] = useState(defaultScope);
  const today = todayISO();

  const scoped = useMemo(
    () =>
      visits.filter((v) => {
        if (scope === "today") return v.date === today;
        if (scope === "upcoming") return v.date > today;
        if (scope === "past") return v.date < today;
        return true;
      }),
    [visits, scope, today],
  );
  const searched = useVisitSearch(scoped, query);
  const counts = useMemo(() => {
    const c = { all: searched.length };
    for (const k of Object.keys(STATUS)) c[k] = searched.filter((v) => v.status === k).length;
    return c;
  }, [searched]);
  const filtered = status === "all" ? searched : searched.filter((v) => v.status === status);

  const bar = (
    <div className="flex flex-col gap-3 border-b border-line px-5 py-4 xl:flex-row xl:items-center">
      <div className="xl:w-80">
        <Input icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, host, reference…" aria-label="Search visitors" />
      </div>
      <Select value={scope} onChange={(e) => setScope(e.target.value)} className="xl:w-44" aria-label="Date range">
        <option value="all">All dates</option>
        <option value="today">Today</option>
        <option value="upcoming">Upcoming</option>
        <option value="past">Past</option>
      </Select>
      <div className="overflow-x-auto xl:ml-auto">
        <Segmented
          value={status}
          onChange={setStatus}
          options={[{ value: "all", label: "All", count: counts.all }, ...Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label, count: counts[value] }))]}
        />
      </div>
    </div>
  );
  return { filtered, bar, query };
}

export function ActivityFeed({ entries, limit = 8, empty = "No recent activity." }) {
  const { users } = useLookups();
  const list = [...entries].sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
  if (!list.length) return <p className="px-5 py-8 text-center text-sm text-ink-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-line">
      {list.map((e) => (
        <li key={e.id} className="flex gap-3 px-5 py-3">
          <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", e.action.includes("cancel") ? "bg-danger-700" : e.action.includes("admit") || e.action.includes("pass") ? "bg-ok-700" : e.action.includes("checked_out") ? "bg-navy-600" : "bg-gold-500")} />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-ink">
              <span className="font-semibold">{AUDIT_LABELS[e.action] ?? e.action}</span>
              {e.subject && <span className="text-ink-muted"> · {e.subject}</span>}
            </p>
            <p className="truncate text-xs text-ink-subtle">
              {users[e.actorId]?.name ?? "System"} · {formatTimestamp(e.at)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function downloadCsv(filename, rows) {
  const esc = (v) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function useVisitCsv() {
  const { officeName, postName, userName } = useLookups();
  return (filename, visits) =>
    downloadCsv(filename, [
      ["Reference", "Visitor", "Phone", "Organisation", "Visiting", "Office", "Date", "Expected time", "Entrance", "Status", "Pass number", "Checked in", "Checked out", "Admitted by", "Registered by"],
      ...visits.map((v) => [
        v.ref,
        v.fullName,
        v.phone,
        v.organisation,
        v.hostName,
        officeName(v.officeId),
        v.date,
        v.time,
        postName(v.pass?.postId ?? v.postId),
        STATUS[v.status].label,
        v.pass?.number,
        v.checkInAt ? formatTimestamp(v.checkInAt) : "",
        v.checkOutAt ? formatTimestamp(v.checkOutAt) : "",
        v.pass ? userName(v.pass.issuedBy) : "",
        userName(v.registeredBy),
      ]),
    ]);
}

export function ExportButton({ onClick }) {
  return (
    <Button variant="secondary" size="sm" icon={Download} onClick={onClick}>
      Export CSV
    </Button>
  );
}

