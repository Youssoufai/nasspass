"use client";

import { useLookups, useStore, useVisibleVisits } from "@/lib/store";
import { HistoryView } from "../staff/StaffHistory";

export function SecurityHistory() {
  const { user } = useStore();
  const { postName } = useLookups();
  const visits = useVisibleVisits();
  return (
    <HistoryView
      visits={visits}
      eyebrow={postName(user.postId)}
      description="Completed and cancelled visits relevant to your post."
      detailHref={(v) => `/security/verify?id=${v.id}`}
      columns={["visitor", "host", "when", "pass", "status"]}
    />
  );
}
