"use client";

import { useMemo, useState } from "react";
import { useLookups, useStore } from "@/lib/store";
import { formatDuration, isoDate, minutesBetween, todayISO } from "@/lib/utils";
import { PageHeader, Panel, PanelHeader, StatCard } from "@/components/ui/Panel";
import { Segmented } from "@/components/ui/Field";
import { BarList, ColumnChart } from "@/components/charts/Charts";
import { downloadCsv, ExportButton } from "../shared";
import { countBy, dailySeries } from "./stats";

export function AdminReports() {
  const { state } = useStore();
  const { officeName, postName } = useLookups();
  const [days, setDays] = useState(14);

  const r = useMemo(() => {
    const since = isoDate(-(days - 1));
    const inRange = state.visits.filter((v) => v.date >= since && v.date <= todayISO());
    const admitted = inRange.filter((v) => v.checkInAt);
    const completed = inRange.filter((v) => v.checkOutAt);
    const cancelled = inRange.filter((v) => v.status === "cancelled");
    const noShow = inRange.filter((v) => v.status === "expected" && v.date < todayISO());
    const avgStay = completed.length ? Math.round(completed.reduce((s, v) => s + minutesBetween(v.checkInAt, v.checkOutAt), 0) / completed.length) : 0;
    const onTime = admitted.filter((v) => {
      const [h, m] = v.time.split(":").map(Number);
      const d = new Date(v.checkInAt);
      return d.getHours() * 60 + d.getMinutes() - (h * 60 + m) <= 15;
    }).length;
    const hours = Array.from({ length: 10 }, (_, i) => 8 + i).map((h) => ({
      key: String(h),
      label: `${h}`,
      tooltip: `${String(h).padStart(2, "0")}:00 – ${String(h + 1).padStart(2, "0")}:00`,
      value: admitted.filter((v) => new Date(v.checkInAt).getHours() === h).length,
    }));
    return {
      inRange,
      admitted: admitted.length,
      cancelled: cancelled.length,
      noShow: noShow.length,
      avgStay,
      onTimeRate: admitted.length ? Math.round((onTime / admitted.length) * 100) : 0,
      daily: dailySeries(state.visits, days),
      hours,
      byOffice: countBy(admitted, (v) => v.officeId, officeName),
      byPost: countBy(admitted, (v) => v.pass.postId, postName),
      byPurpose: countBy(inRange.filter((v) => v.status !== "cancelled"), (v) => v.purpose, (k) => k),
    };
  }, [state.visits, days, officeName, postName]);

  const exportSummary = () =>
    downloadCsv(`nasspass-report-${days}d-${todayISO()}.csv`, [
      ["Metric", "Value"],
      ["Period (days)", days],
      ["Registrations", r.inRange.length],
      ["Admitted", r.admitted],
      ["Cancelled", r.cancelled],
      ["Did not attend", r.noShow],
      ["Average stay (min)", r.avgStay],
      ["On-time arrival rate (%)", r.onTimeRate],
      [],
      ["Office", "Admitted"],
      ...r.byOffice.map((d) => [d.label, d.value]),
      [],
      ["Security post", "Admitted"],
      ...r.byPost.map((d) => [d.label, d.value]),
    ]);

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Visitor activity reports"
        description="Volumes, timing and distribution of visits across the complex."
        actions={
          <>
            <Segmented value={days} onChange={setDays} options={[{ value: 7, label: "7 days" }, { value: 14, label: "14 days" }, { value: 30, label: "30 days" }]} />
            <ExportButton onClick={exportSummary} />
          </>
        }
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Visitors admitted" value={r.admitted} hint={`${r.inRange.length} registrations`} accent />
        <StatCard label="Average stay" value={formatDuration(r.avgStay)} hint="Completed visits" />
        <StatCard label="Arrived on time" value={`${r.onTimeRate}%`} hint="Within 15 min of expected" />
        <StatCard label="Cancelled / no-show" value={`${r.cancelled} / ${r.noShow}`} hint="Not admitted" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader title="Daily admissions" description={`Last ${days} days`} />
          <div className="px-5 pt-6 pb-4">
            <ColumnChart data={r.daily} valueLabel="admitted" />
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Peak arrival hours" description="Check-ins by hour of day" />
          <div className="px-5 pt-6 pb-4">
            <ColumnChart data={r.hours} valueLabel="check-ins" highlightLast={false} />
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel>
          <PanelHeader title="By office" />
          <div className="px-5 py-5"><BarList data={r.byOffice} /></div>
        </Panel>
        <Panel>
          <PanelHeader title="By security post" />
          <div className="px-5 py-5"><BarList data={r.byPost} /></div>
        </Panel>
        <Panel>
          <PanelHeader title="By purpose" />
          <div className="px-5 py-5"><BarList data={r.byPurpose} /></div>
        </Panel>
      </div>
    </>
  );
}
