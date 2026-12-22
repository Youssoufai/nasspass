"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarClock, DoorClosed, DoorOpen, LogOut, Search, ShieldAlert } from "lucide-react";
import { useLookups, useStore, useVisibleVisits } from "@/lib/store";
import { cn, formatDuration, formatTime, formatTimestamp, minutesBetween, todayISO } from "@/lib/utils";
import { PageHeader, Panel, PanelHeader, StatCard } from "@/components/ui/Panel";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { CheckOutDialog } from "./CheckOutDialog";
import { byDateTime } from "../shared";

/** Arrival window: visitors due within the next 30 minutes or already late. */
function isDue(v, now) {
  const [h, m] = v.time.split(":").map(Number);
  const due = new Date(now);
  due.setHours(h, m, 0, 0);
  return due - now <= 30 * 60000;
}

export function SecurityOverview() {
  const { user } = useStore();
  const { postName } = useLookups();
  const visits = useVisibleVisits();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [checkingOut, setCheckingOut] = useState(null);
  const today = todayISO();

  const data = useMemo(() => {
    const now = new Date();
    const todays = visits.filter((v) => v.date === today);
    const expected = todays.filter((v) => v.status === "expected").sort(byDateTime);
    const awaiting = expected.filter((v) => isDue(v, now));
    const inside = visits.filter((v) => v.status === "checked_in").sort((a, b) => a.checkInAt.localeCompare(b.checkInAt));
    const exited = todays.filter((v) => v.status === "checked_out");
    return { todays, expected, awaiting, inside, exited };
  }, [visits, today]);

  return (
    <>
      <PageHeader eyebrow={`On duty · ${postName(user.postId)}`} title="Security overview" description="Visitors registered for your post and any entrance today." />

      {/* Primary action: search */}
      <Panel className="mb-6 overflow-hidden border-navy-900 ring-1 ring-navy-900">
        <form
          className="flex flex-col gap-3 p-4 sm:flex-row sm:p-5"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/security/verify${query ? `?q=${encodeURIComponent(query)}` : ""}`);
          }}
        >
          <div className="flex-1">
            <label htmlFor="quick-search" className="mb-2 block text-xs font-semibold tracking-[0.14em] text-gold-500 uppercase">
              Visitor at the desk?
            </label>
            <Input id="quick-search" size="lg" icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type the visitor's name or host" autoComplete="off" className="border-transparent" />
          </div>
          <Button type="submit" variant="gold" size="xl" iconRight={ArrowRight} className="sm:self-end">
            Find &amp; verify
          </Button>
        </form>
      </Panel>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Expected today" value={data.expected.length + data.inside.length + data.exited.length} hint={`${data.expected.length} yet to arrive`} icon={CalendarClock} />
        <StatCard label="Awaiting verification" value={data.awaiting.length} hint="Due within 30 min or late" icon={ShieldAlert} accent />
        <StatCard label="Currently inside" value={data.inside.length} hint="Holding a visitor pass" icon={DoorOpen} />
        <StatCard label="Exited today" value={data.exited.length} hint="Passes returned" icon={DoorClosed} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel>
          <PanelHeader title="Arriving" description="Next expected visitors" actions={<ButtonLink href="/security/expected" variant="ghost" size="sm">All expected</ButtonLink>} />
          {data.expected.length ? (
            <ul className="divide-y divide-line">
              {data.expected.slice(0, 6).map((v) => {
                const due = isDue(v, new Date());
                return (
                  <li key={v.id} className="flex items-center gap-4 px-5 py-3">
                    <span className={cn("w-[72px] shrink-0 text-sm font-semibold whitespace-nowrap tabular-nums", due ? "text-warn-700" : "text-navy-900")}>{formatTime(v.time)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink">{v.fullName}</p>
                      <p className="truncate text-[13px] text-ink-muted">{v.hostName} · {postName(v.postId)}</p>
                    </div>
                    <ButtonLink href={`/security/verify?id=${v.id}`} size="sm" variant={due ? "primary" : "secondary"}>
                      Verify
                    </ButtonLink>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-ink-muted">No more visitors expected today.</p>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="On the premises" description="Admitted visitors who have not exited" actions={<ButtonLink href="/security/active" variant="ghost" size="sm">All active</ButtonLink>} />
          {data.inside.length ? (
            <ul className="divide-y divide-line">
              {data.inside.slice(0, 6).map((v) => (
                <li key={v.id} className="flex items-center gap-4 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{v.fullName}</p>
                    <p className="truncate text-[13px] text-ink-muted">
                      <span className="font-mono">{v.pass.number}</span> · in {formatTimestamp(v.checkInAt, { withDate: false })} ({formatDuration(minutesBetween(v.checkInAt))})
                    </p>
                  </div>
                  <Button size="sm" variant="secondary" icon={LogOut} onClick={() => setCheckingOut(v)}>
                    Check out
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-ink-muted">No visitors currently inside.</p>
          )}
        </Panel>
      </div>
      {checkingOut && <CheckOutDialog visit={checkingOut} onClose={() => setCheckingOut(null)} />}
    </>
  );
}
