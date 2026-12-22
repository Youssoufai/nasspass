"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { History, Search } from "lucide-react";
import { useLookups, useStore, useVisibleVisits } from "@/lib/store";
import { todayISO } from "@/lib/utils";
import { EmptyState, PageHeader, Panel } from "@/components/ui/Panel";
import { Input, Segmented } from "@/components/ui/Field";
import { VisitorTable } from "@/components/visitors/VisitorTable";
import { byDateTimeDesc, ExportButton, useVisitCsv, useVisitSearch } from "../shared";

/** Completed, cancelled and past visits. Shared by staff and security. */
export function HistoryView({ visits, eyebrow, description, detailHref, columns }) {
  const router = useRouter();
  const toCsv = useVisitCsv();
  const [query, setQuery] = useState("");
  const [outcome, setOutcome] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const today = todayISO();

  const past = useMemo(
    () => visits.filter((v) => v.status === "checked_out" || v.status === "cancelled" || v.date < today).sort(byDateTimeDesc),
    [visits, today],
  );
  const searched = useVisitSearch(past, query);
  const filtered = searched.filter(
    (v) =>
      (outcome === "all" || (outcome === "completed" ? v.status === "checked_out" : outcome === "cancelled" ? v.status === "cancelled" : v.status === "expected")) &&
      (!from || v.date >= from) &&
      (!to || v.date <= to),
  );

  return (
    <>
      <PageHeader eyebrow={eyebrow} title="Visit history" description={description} actions={<ExportButton onClick={() => toCsv(`nasspass-history-${today}.csv`, filtered)} />} />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-end">
          <div className="lg:w-80">
            <Input icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, host, pass number…" aria-label="Search history" />
          </div>
          <div className="flex items-center gap-2">
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" className="w-40" />
            <span className="text-sm text-ink-subtle">to</span>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" className="w-40" />
          </div>
          <Segmented
            className="lg:ml-auto"
            value={outcome}
            onChange={setOutcome}
            options={[
              { value: "all", label: "All" },
              { value: "completed", label: "Completed" },
              { value: "cancelled", label: "Cancelled" },
              { value: "noshow", label: "Did not attend" },
            ]}
          />
        </div>
        <VisitorTable
          visits={filtered}
          columns={columns}
          onRowClick={detailHref ? (v) => router.push(detailHref(v)) : undefined}
          emptyState={<EmptyState icon={History} title="No past visits match" description="Adjust the search or date range." />}
        />
        <p className="border-t border-line px-5 py-3 text-xs text-ink-subtle">{filtered.length} records</p>
      </Panel>
    </>
  );
}

export function StaffHistory() {
  const { user } = useStore();
  const { officeName } = useLookups();
  const visits = useVisibleVisits();
  return (
    <HistoryView
      visits={visits}
      eyebrow={officeName(user.officeId)}
      description="Completed and cancelled visits for your office. Expected visitors who never arrived are listed as Expected on a past date."
      detailHref={(v) => `/staff/visitors/${v.id}`}
      columns={["visitor", "host", "when", "pass", "status"]}
    />
  );
}
