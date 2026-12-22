"use client";

import { useStore, useLookups } from "@/lib/store";
import { AUDIT_LABELS } from "@/lib/domain";
import { cn, formatTimestamp } from "@/lib/utils";

const DOT = {
  "visitor.registered": "bg-info-700",
  "visitor.updated": "bg-info-700",
  "visitor.cancelled": "bg-danger-700",
  "visit.verified": "bg-gold-500",
  "visit.admitted": "bg-ok-700",
  "pass.issued": "bg-ok-700",
  "visit.checked_out": "bg-navy-600",
};

/** Traceable history of a single visit, drawn from the audit log. */
export function VisitTimeline({ visitId }) {
  const { state } = useStore();
  const { users } = useLookups();
  const entries = state.audit.filter((a) => a.visitId === visitId);
  if (!entries.length) return <p className="text-sm text-ink-muted">No activity recorded.</p>;
  return (
    <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-line">
      {entries.map((e) => {
        const actor = users[e.actorId];
        return (
          <li key={e.id} className="relative pl-7">
            <span className={cn("absolute top-1.5 left-0 size-[11px] rounded-full ring-4 ring-white", DOT[e.action] ?? "bg-ink-subtle")} />
            <p className="text-sm font-semibold text-ink">{AUDIT_LABELS[e.action] ?? e.action}</p>
            <p className="text-[13px] text-ink-muted">
              {actor?.name ?? "Unknown"} <span className="text-ink-subtle">· {actor?.title}</span>
            </p>
            <p className="text-[13px] text-ink-muted">{e.details}</p>
            <p className="mt-0.5 text-xs text-ink-subtle tabular-nums">{formatTimestamp(e.at)}</p>
          </li>
        );
      })}
    </ol>
  );
}
