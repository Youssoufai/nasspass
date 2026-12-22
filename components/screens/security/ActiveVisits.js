"use client";

import { useMemo, useState } from "react";
import { DoorOpen, LogOut, Printer, Search } from "lucide-react";
import { useLookups, useStore, useVisibleVisits } from "@/lib/store";
import { cn, formatDuration, formatTimestamp, matches, minutesBetween } from "@/lib/utils";
import { EmptyState, PageHeader, Panel } from "@/components/ui/Panel";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { PassModal } from "@/components/visitors/VisitorPass";
import { CheckOutDialog } from "./CheckOutDialog";

export function ActiveVisits() {
  const { user } = useStore();
  const { postName, officeName } = useLookups();
  const visits = useVisibleVisits();
  const [query, setQuery] = useState("");
  const [checkingOut, setCheckingOut] = useState(null);
  const [passFor, setPassFor] = useState(null);

  const inside = useMemo(
    () =>
      visits
        .filter((v) => v.status === "checked_in")
        .filter((v) => matches(`${v.fullName} ${v.pass.number} ${v.hostName}`, query))
        .sort((a, b) => a.checkInAt.localeCompare(b.checkInAt)),
    [visits, query],
  );

  return (
    <>
      <PageHeader eyebrow={postName(user.postId)} title="Active visits" description="Visitors currently on the premises. Collect the pass and record the exit when a visitor leaves." />
      <Panel>
        <div className="border-b border-line px-5 py-4">
          <div className="sm:w-96">
            <Input icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or pass number" aria-label="Search active visits" autoFocus />
          </div>
        </div>
        {inside.length ? (
          <Table>
            <THead>
              <TH>Visitor</TH>
              <TH>Pass</TH>
              <TH>Visiting</TH>
              <TH>Checked in</TH>
              <TH>Duration</TH>
              <TH align="right">
                <span className="sr-only">Actions</span>
              </TH>
            </THead>
            <tbody>
              {inside.map((v) => {
                const mins = minutesBetween(v.checkInAt);
                return (
                  <TR key={v.id}>
                    <TD>
                      <p className="font-semibold text-ink">{v.fullName}</p>
                      <p className="text-[13px] text-ink-muted">{v.organisation || v.phone}</p>
                    </TD>
                    <TD className="font-mono text-[13px] font-semibold whitespace-nowrap">{v.pass.number}</TD>
                    <TD>
                      <p>{v.hostName}</p>
                      <p className="max-w-[240px] truncate text-[13px] text-ink-muted">{officeName(v.officeId)}</p>
                    </TD>
                    <TD className="whitespace-nowrap">
                      <p>{formatTimestamp(v.checkInAt, { withDate: false })}</p>
                      <p className="text-[13px] text-ink-muted">{postName(v.pass.postId)}</p>
                    </TD>
                    <TD className={cn("whitespace-nowrap tabular-nums", mins > 240 ? "font-semibold text-warn-700" : "text-ink-muted")}>{formatDuration(mins)}</TD>
                    <TD align="right" className="whitespace-nowrap">
                      <div className="inline-flex gap-2">
                        <Button size="sm" variant="ghost" icon={Printer} onClick={() => setPassFor(v)} aria-label={`Reprint pass for ${v.fullName}`}>
                          <span className="hidden xl:inline">Pass</span>
                        </Button>
                        <Button size="sm" icon={LogOut} onClick={() => setCheckingOut(v)}>
                          Check out
                        </Button>
                      </div>
                    </TD>
                  </TR>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <EmptyState icon={DoorOpen} title={query ? "No active visit matches" : "No visitors inside"} description={query ? "Check the pass number and try again." : "Admitted visitors will appear here until their exit is recorded."} />
        )}
      </Panel>
      {checkingOut && <CheckOutDialog visit={checkingOut} onClose={() => setCheckingOut(null)} />}
      <PassModal visit={passFor} open={!!passFor} onClose={() => setPassFor(null)} />
    </>
  );
}
