"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, CalendarDays, CircleCheck, DoorOpen, UserPlus, Users } from "lucide-react";
import { useLookups, useStore, useVisibleVisits } from "@/lib/store";
import { formatTime, relativeDay, todayISO } from "@/lib/utils";
import { PageHeader, Panel, PanelHeader, StatCard, EmptyState } from "@/components/ui/Panel";
import { ButtonLink } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { ActivityFeed, byDateTime, firstName, greeting } from "../shared";

export function StaffOverview() {
  const { state, user } = useStore();
  const { officeName, postName } = useLookups();
  const visits = useVisibleVisits();
  const router = useRouter();
  const today = todayISO();

  const { todays, upcoming, stats } = useMemo(() => {
    const todays = visits.filter((v) => v.date === today).sort(byDateTime);
    const upcoming = visits.filter((v) => v.date > today && v.status === "expected").sort(byDateTime);
    return {
      todays,
      upcoming,
      stats: {
        expected: todays.filter((v) => v.status === "expected").length,
        inside: todays.filter((v) => v.status === "checked_in").length,
        completed: todays.filter((v) => v.status === "checked_out").length,
        upcoming: upcoming.length,
      },
    };
  }, [visits, today]);

  const officeActivity = state.audit.filter((a) => visits.some((v) => v.id === a.visitId));

  return (
    <>
      <PageHeader
        eyebrow={officeName(user.officeId)}
        title={`${greeting()}, ${firstName(user.name)}`}
        description="Here is who is expected at your office today, and who is already on the premises."
        actions={
          <ButtonLink href="/staff/register" icon={UserPlus}>
            Register visitor
          </ButtonLink>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Expected today" value={stats.expected} hint="Awaiting arrival" icon={CalendarClock} accent />
        <StatCard label="Currently checked in" value={stats.inside} hint="On the premises now" icon={DoorOpen} />
        <StatCard label="Completed today" value={stats.completed} hint="Checked out" icon={CircleCheck} />
        <StatCard label="Upcoming" value={stats.upcoming} hint="Future appointments" icon={CalendarDays} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader title="Today's visitors" description={`${todays.length} registered for today`} actions={<ButtonLink href="/staff/visitors" variant="ghost" size="sm">View all</ButtonLink>} />
          {todays.length ? (
            <ul className="divide-y divide-line">
              {todays.map((v) => (
                <li key={v.id}>
                  <button onClick={() => router.push(`/staff/visitors/${v.id}`)} className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-navy-50/50">
                    <span className="w-[72px] shrink-0 text-sm font-semibold whitespace-nowrap text-navy-900 tabular-nums">{formatTime(v.time)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{v.fullName}</span>
                      <span className="block truncate text-[13px] text-ink-muted">
                        {v.purpose} · {v.hostName}
                      </span>
                    </span>
                    <span className="hidden text-[13px] text-ink-subtle md:block">{postName(v.postId)}</span>
                    <StatusBadge status={v.status} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Users} title="No visitors registered for today" description="Register a visitor so security can verify them on arrival." action={<ButtonLink href="/staff/register" size="sm" icon={UserPlus}>Register visitor</ButtonLink>} />
          )}
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Upcoming appointments" />
            {upcoming.length ? (
              <ul className="divide-y divide-line">
                {upcoming.slice(0, 5).map((v) => (
                  <li key={v.id}>
                    <button onClick={() => router.push(`/staff/visitors/${v.id}`)} className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-navy-50/50">
                      <span className="grid w-12 shrink-0 rounded-md border border-line py-1 text-center leading-tight">
                        <span className="text-[10px] font-semibold text-gold-600 uppercase">{new Date(v.date + "T12:00").toLocaleDateString("en-GB", { month: "short" })}</span>
                        <span className="font-serif text-lg font-semibold text-navy-900">{Number(v.date.slice(8))}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">{v.fullName}</span>
                        <span className="block truncate text-[13px] text-ink-muted">
                          {relativeDay(v.date)}, {formatTime(v.time)} · {v.purpose}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center text-sm text-ink-muted">No upcoming appointments.</p>
            )}
          </Panel>
          <Panel>
            <PanelHeader title="Recent activity" description="Your office's visitors" />
            <ActivityFeed entries={officeActivity} limit={6} />
          </Panel>
        </div>
      </div>
    </>
  );
}
