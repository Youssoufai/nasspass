"use client";

import { LogOut } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { formatDuration, formatTimestamp, minutesBetween } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

/** Confirms a visitor's exit. The officer collects the pass before confirming. */
export function CheckOutDialog({ visit, onClose, onDone }) {
  const { actions } = useStore();
  const { postName } = useLookups();
  const toast = useToast();
  if (!visit) return null;

  const confirm = () => {
    const res = actions.checkOut(visit.id);
    if (!res.ok) return toast({ title: "Exit not recorded", description: res.error, tone: "error" });
    toast({ title: `${visit.fullName} checked out`, description: `Pass ${visit.pass.number} returned. Visit marked complete.` });
    onDone?.(res.visit);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Record visitor exit"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Not yet
          </Button>
          <Button icon={LogOut} onClick={confirm} autoFocus>
            Confirm check-out
          </Button>
        </>
      }
    >
      <p className="font-serif text-xl font-semibold text-navy-900">{visit.fullName}</p>
      <p className="text-sm text-ink-muted">{visit.hostName}</p>
      <div className="mt-4 rounded-md border border-gold-500/40 bg-gold-100/40 px-4 py-3">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">Collect pass</p>
        <p className="font-mono text-xl font-bold tracking-wider text-navy-900">{visit.pass.number}</p>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-ink-subtle">Checked in</dt>
          <dd className="font-medium">{formatTimestamp(visit.checkInAt, { withDate: false })} · {postName(visit.pass.postId)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-subtle">Time on premises</dt>
          <dd className="font-medium">{formatDuration(minutesBetween(visit.checkInAt))}</dd>
        </div>
      </dl>
    </Modal>
  );
}
