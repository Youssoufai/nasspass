"use client";

import { ChevronRight } from "lucide-react";
import { useLookups } from "@/lib/store";
import { formatTime, relativeDay } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/Badge";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";

/**
 * Shared visitor table. Columns are toggled per screen so staff, security and
 * admin views stay consistent without becoming one overloaded table.
 */
export function VisitorTable({ visits, onRowClick, columns = ["visitor", "host", "when", "post", "status"], actions, emptyState, selectedId }) {
  const { officeName, postName } = useLookups();
  if (!visits.length) return emptyState ?? null;
  const show = (c) => columns.includes(c);
  return (
    <Table>
      <THead>
        {show("visitor") && <TH>Visitor</TH>}
        {show("host") && <TH>Visiting</TH>}
        {show("office") && <TH>Office</TH>}
        {show("when") && <TH>Expected</TH>}
        {show("post") && <TH>Entrance</TH>}
        {show("pass") && <TH>Pass</TH>}
        {show("status") && <TH>Status</TH>}
        {actions ? <TH align="right"><span className="sr-only">Actions</span></TH> : onRowClick ? <TH><span className="sr-only">Open</span></TH> : null}
      </THead>
      <tbody>
        {visits.map((v) => (
          <TR key={v.id} onClick={onRowClick ? () => onRowClick(v) : undefined} selected={selectedId === v.id}>
            {show("visitor") && (
              <TD>
                <p className="font-semibold text-ink">{v.fullName}</p>
                <p className="text-[13px] text-ink-muted">{v.organisation || v.phone}</p>
              </TD>
            )}
            {show("host") && (
              <TD>
                <p className="text-ink">{v.hostName}</p>
                {!show("office") && <p className="max-w-[260px] truncate text-[13px] text-ink-muted">{officeName(v.officeId)}</p>}
              </TD>
            )}
            {show("office") && <TD className="max-w-[240px] text-ink-muted">{officeName(v.officeId)}</TD>}
            {show("when") && (
              <TD className="whitespace-nowrap">
                <p className="text-ink">{relativeDay(v.date)}</p>
                <p className="text-[13px] text-ink-muted tabular-nums">{formatTime(v.time)}</p>
              </TD>
            )}
            {show("post") && <TD className="whitespace-nowrap text-ink-muted">{postName(v.postId)}</TD>}
            {show("pass") && <TD className="font-mono text-[13px] whitespace-nowrap text-ink">{v.pass?.number ?? <span className="text-ink-subtle">—</span>}</TD>}
            {show("status") && (
              <TD>
                <StatusBadge status={v.status} />
              </TD>
            )}
            {actions ? (
              <TD align="right" className="whitespace-nowrap">
                <div onClick={(e) => e.stopPropagation()} className="inline-flex gap-2">{actions(v)}</div>
              </TD>
            ) : onRowClick ? (
              <TD align="right" className="w-8 text-ink-subtle">
                <ChevronRight size={16} />
              </TD>
            ) : null}
          </TR>
        ))}
      </tbody>
    </Table>
  );
}
