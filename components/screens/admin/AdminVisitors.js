"use client";

import { useParams, useRouter } from "next/navigation";
import { UsersRound } from "lucide-react";
import { useStore } from "@/lib/store";
import { todayISO } from "@/lib/utils";
import { EmptyState, PageHeader, Panel } from "@/components/ui/Panel";
import { VisitorTable } from "@/components/visitors/VisitorTable";
import { VisitNotFound, VisitRecord } from "../staff/StaffVisitorDetail";
import { byDateTimeDesc, ExportButton, useVisitCsv, useVisitFilters } from "../shared";

export function AdminVisitors() {
  const { state } = useStore();
  const router = useRouter();
  const toCsv = useVisitCsv();
  const sorted = [...state.visits].sort(byDateTimeDesc);
  const { filtered, bar } = useVisitFilters(sorted, { defaultScope: "today" });
  return (
    <>
      <PageHeader eyebrow="Administration" title="Visitors" description="Every registration across all offices and posts." actions={<ExportButton onClick={() => toCsv(`nasspass-visitors-${todayISO()}.csv`, filtered)} />} />
      <Panel>
        {bar}
        <VisitorTable
          visits={filtered}
          columns={["visitor", "office", "when", "post", "pass", "status"]}
          onRowClick={(v) => router.push(`/admin/visitors/${v.id}`)}
          emptyState={<EmptyState icon={UsersRound} title="No visitors match" />}
        />
        <p className="border-t border-line px-5 py-3 text-xs text-ink-subtle">{filtered.length} records</p>
      </Panel>
    </>
  );
}

export function AdminVisitorDetail() {
  const { id } = useParams();
  const { state } = useStore();
  const visit = state.visits.find((v) => v.id === id);
  if (!visit) return <VisitNotFound backHref="/admin/visitors" />;
  return <VisitRecord visit={visit} backHref="/admin/visitors" backLabel="All visitors" canCancel />;
}
