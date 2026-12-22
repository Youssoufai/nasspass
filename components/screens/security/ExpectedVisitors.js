"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, Search } from "lucide-react";
import { useLookups, useStore, useVisibleVisits } from "@/lib/store";
import { isoDate, matches, todayISO } from "@/lib/utils";
import { EmptyState, PageHeader, Panel } from "@/components/ui/Panel";
import { Input, Segmented, Select } from "@/components/ui/Field";
import { ButtonLink } from "@/components/ui/Button";
import { VisitorTable } from "@/components/visitors/VisitorTable";
import { byDateTime } from "../shared";

export function ExpectedVisitors() {
  const { user } = useStore();
  const { postName, officeName, posts } = useLookups();
  const visits = useVisibleVisits();
  const router = useRouter();
  const [date, setDate] = useState(todayISO());
  const [post, setPost] = useState("visible");
  const [query, setQuery] = useState("");

  const list = useMemo(
    () =>
      visits
        .filter((v) => v.date === date && (v.status === "expected" || v.status === "cancelled"))
        .filter((v) => (post === "mine" ? v.postId === user.postId : post === "any" ? !v.postId : true))
        .filter((v) => matches(`${v.fullName} ${v.hostName} ${officeName(v.officeId)}`, query))
        .sort((a, b) => (a.status === "cancelled") - (b.status === "cancelled") || byDateTime(a, b)),
    [visits, date, post, query, user.postId, officeName],
  );

  return (
    <>
      <PageHeader eyebrow={postName(user.postId)} title="Expected visitors" description="Registered visitors who have not yet arrived. Cancelled registrations are shown so they can be refused." />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center">
          <div className="lg:w-72">
            <Input icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Visitor or host" aria-label="Search" />
          </div>
          <Segmented
            value={date}
            onChange={setDate}
            options={[
              { value: todayISO(), label: "Today" },
              { value: isoDate(1), label: "Tomorrow" },
              { value: isoDate(2), label: new Date(isoDate(2) + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }) },
            ]}
          />
          <Select value={post} onChange={(e) => setPost(e.target.value)} className="lg:ml-auto lg:w-64" aria-label="Security post">
            <option value="visible">All my entrances</option>
            <option value="mine">{posts[user.postId]?.code} only</option>
            <option value="any">Any entrance only</option>
          </Select>
        </div>
        <VisitorTable
          visits={list}
          columns={["visitor", "host", "when", "post", "status"]}
          onRowClick={(v) => router.push(`/security/verify?id=${v.id}`)}
          actions={(v) =>
            v.status === "expected" ? (
              <ButtonLink href={`/security/verify?id=${v.id}`} size="sm">
                Verify
              </ButtonLink>
            ) : (
              <span className="text-[13px] font-semibold text-danger-700">Do not admit</span>
            )
          }
          emptyState={<EmptyState icon={ClipboardList} title="No expected visitors" description="Nobody else is registered for this date at your post." />}
        />
      </Panel>
    </>
  );
}
