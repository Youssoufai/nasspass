"use client";

import { useMemo, useState } from "react";
import { FileClock, Search } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { AUDIT_LABELS } from "@/lib/domain";
import { ROLES } from "@/lib/permissions";
import { formatTimestamp, matches, todayISO } from "@/lib/utils";
import { EmptyState, PageHeader, Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { downloadCsv, ExportButton } from "../shared";

const ACTION_GROUPS = {
  all: "All actions",
  registration: "Registrations & changes",
  access: "Verification, admission & passes",
  exit: "Check-outs",
  admin: "Administration",
  session: "Sign-ins",
};

function groupOf(action) {
  if (action.startsWith("visitor.")) return "registration";
  if (action === "visit.checked_out") return "exit";
  if (action.startsWith("visit.") || action.startsWith("pass.")) return "access";
  if (action.startsWith("session.")) return "session";
  return "admin";
}

const TONE = { registration: "info", access: "ok", exit: "neutral", admin: "gold", session: "neutral" };
const PAGE = 50;

export function AdminAudit() {
  const { state } = useStore();
  const { users, postName } = useLookups();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [role, setRole] = useState("all");
  const [limit, setLimit] = useState(PAGE);

  const list = useMemo(
    () =>
      [...state.audit]
        .reverse()
        .filter((e) => group === "all" || groupOf(e.action) === group)
        .filter((e) => role === "all" || users[e.actorId]?.role === role)
        .filter((e) => matches(`${users[e.actorId]?.name ?? ""} ${e.subject ?? ""} ${e.visitRef ?? ""} ${e.details ?? ""}`, query)),
    [state.audit, group, role, query, users],
  );

  const exportCsv = () =>
    downloadCsv(`nasspass-audit-${todayISO()}.csv`, [
      ["Timestamp", "Actor", "Role", "Action", "Subject", "Reference", "Post", "Details"],
      ...list.map((e) => [e.at, users[e.actorId]?.name, users[e.actorId]?.role, AUDIT_LABELS[e.action] ?? e.action, e.subject, e.visitRef, e.postId ? postName(e.postId) : "", e.details]),
    ]);

  return (
    <>
      <PageHeader eyebrow="Administration" title="Audit logs" description="An append-only record of who registered, verified, admitted and checked out each visitor, and every administrative change." actions={<ExportButton onClick={exportCsv} />} />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center">
          <div className="lg:w-80">
            <Input icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Person, visitor, reference…" aria-label="Search audit log" />
          </div>
          <Select value={group} onChange={(e) => setGroup(e.target.value)} className="lg:w-64" aria-label="Action type">
            {Object.entries(ACTION_GROUPS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </Select>
          <Select value={role} onChange={(e) => setRole(e.target.value)} className="lg:w-48" aria-label="Actor role">
            <option value="all">All roles</option>
            {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
          </Select>
          <p className="text-xs text-ink-subtle lg:ml-auto">{list.length} entries</p>
        </div>
        {list.length ? (
          <Table>
            <THead>
              <TH>Time</TH>
              <TH>Performed by</TH>
              <TH>Action</TH>
              <TH>Subject</TH>
              <TH>Details</TH>
            </THead>
            <tbody>
              {list.slice(0, limit).map((e) => {
                const actor = users[e.actorId];
                const g = groupOf(e.action);
                return (
                  <TR key={e.id}>
                    <TD className="font-mono text-[12px] whitespace-nowrap text-ink-muted">{formatTimestamp(e.at)}</TD>
                    <TD className="whitespace-nowrap">
                      <p className="font-medium text-ink">{actor?.name ?? "Unknown"}</p>
                      <p className="text-xs text-ink-subtle">{actor ? ROLES[actor.role].short : ""}{e.postId && actor?.role === "security" ? ` · ${postName(e.postId)}` : ""}</p>
                    </TD>
                    <TD className="whitespace-nowrap"><Badge tone={TONE[g]}>{AUDIT_LABELS[e.action] ?? e.action}</Badge></TD>
                    <TD className="whitespace-nowrap">
                      <p className="text-ink">{e.subject ?? "—"}</p>
                      {e.visitRef && <p className="font-mono text-xs text-ink-subtle">{e.visitRef}</p>}
                    </TD>
                    <TD className="max-w-[340px] text-[13px] text-ink-muted">{e.details}</TD>
                  </TR>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <EmptyState icon={FileClock} title="No log entries match" />
        )}
        {list.length > limit && (
          <div className="border-t border-line px-5 py-3 text-center">
            <Button variant="ghost" size="sm" onClick={() => setLimit((l) => l + PAGE)}>Show {Math.min(PAGE, list.length - limit)} more</Button>
          </div>
        )}
      </Panel>
    </>
  );
}
