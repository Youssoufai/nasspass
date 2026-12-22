"use client";

import { useRouter } from "next/navigation";
import { UserPlus, UsersRound } from "lucide-react";
import { useLookups, useStore, useVisibleVisits } from "@/lib/store";
import { PageHeader, Panel, EmptyState } from "@/components/ui/Panel";
import { ButtonLink } from "@/components/ui/Button";
import { VisitorTable } from "@/components/visitors/VisitorTable";
import { byDateTimeDesc, useVisitFilters } from "../shared";

export function StaffVisitors() {
  const { user } = useStore();
  const { officeName } = useLookups();
  const visits = useVisibleVisits();
  const router = useRouter();
  const sorted = [...visits].sort(byDateTimeDesc);
  const { filtered, bar } = useVisitFilters(sorted, { defaultScope: "all" });

  return (
    <>
      <PageHeader
        eyebrow={officeName(user.officeId)}
        title="Visitors"
        description="All visitors registered by your office. Open a record to update or cancel an expected visit."
        actions={<ButtonLink href="/staff/register" icon={UserPlus}>Register visitor</ButtonLink>}
      />
      <Panel>
        {bar}
        <VisitorTable
          visits={filtered}
          onRowClick={(v) => router.push(`/staff/visitors/${v.id}`)}
          columns={["visitor", "host", "when", "post", "status"]}
          emptyState={<EmptyState icon={UsersRound} title="No visitors match" description="Try a different search or filter." />}
        />
        <p className="border-t border-line px-5 py-3 text-xs text-ink-subtle">
          Showing {filtered.length} of {visits.length} registrations
        </p>
      </Panel>
    </>
  );
}
