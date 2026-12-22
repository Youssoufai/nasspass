"use client";

import { useMemo } from "react";
import { Activity, CalendarCheck, DoorOpen, ShieldCheck, Users } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { todayISO, isoDate } from "@/lib/utils";
import { PageHeader, Panel, PanelHeader, StatCard } from "@/components/ui/Panel";
import { ButtonLink } from "@/components/ui/Button";
import { ColumnChart, BarList } from "@/components/charts/Charts";
import { ActivityFeed } from "../shared";
import { countBy, dailySeries } from "./stats";

export function AdminOverview() {
  const { state } = useStore();
  const { postName, officeName } = useLookups();
  const today = todayISO();

  const m = useMemo(() => {
    const v = state.visits;
    const todays = v.filter((x) => x.date === today);
    const weekAgo = isoDate(-6);
    return {
      todayTotal: todays.filter((x) => x.status !== "cancelled").length,
      inside: v.filter((x) => x.status === "checked_in").length,
      admittedWeek: v.filter((x) => x.date >= weekAgo && x.checkInAt).length,
      activeUsers: state.users.filter((u) => u.status === "active").length,
      officers: state.users.filter((u) => u.role === "security" && u.status === "active").length,
      daily: dailySeries(v, 14),
      byPost: countBy(todays.filter((x) => x.pass), (x) => x.pass.postId, postName),
      byOffice: countBy(v.filter((x) => x.date >= isoDate(-29) && x.checkInAt), (x) => x.officeId, officeName).slice(0, 5),
    };
  }, [state, today, postName, officeName]);

  return (
    <>
      <PageHeader eyebrow="System administration" title="Overview" description="Visitor activity across the National Assembly Complex." actions={<ButtonLink href="/admin/reports" variant="secondary">Full reports</ButtonLink>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Visitors today" value={m.todayTotal} hint="Registered, excluding cancelled" icon={CalendarCheck} accent />
        <StatCard label="On premises now" value={m.inside} hint="Checked in, not exited" icon={DoorOpen} />
        <StatCard label="Admitted, last 7 days" value={m.admittedWeek} icon={Activity} />
        <StatCard label="Active users" value={m.activeUsers} hint={`${m.officers} security officers`} icon={Users} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader title="Admissions, last 14 days" description="Visitors checked in per day. Today highlighted." />
          <div className="px-5 pt-6 pb-4">
            <ColumnChart data={m.daily} valueLabel="admitted" />
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Admissions by post today" icon={ShieldCheck} />
          <div className="px-5 py-5">
            <BarList data={m.byPost} empty="No admissions yet today." />
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel>
          <PanelHeader title="Most visited offices" description="Last 30 days" />
          <div className="px-5 py-5">
            <BarList data={m.byOffice} />
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Latest activity" actions={<ButtonLink href="/admin/audit" variant="ghost" size="sm">Audit logs</ButtonLink>} />
          <ActivityFeed entries={state.audit} limit={7} />
        </Panel>
      </div>
    </>
  );
}
