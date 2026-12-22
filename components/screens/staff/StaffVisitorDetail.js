"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, Ban, CircleSlash, IdCard, Pencil, Printer, SearchX } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { formatDateLong, formatTime, formatTimestamp, formatDuration, minutesBetween } from "@/lib/utils";
import { DescriptionList, EmptyState, PageHeader, Panel, PanelHeader } from "@/components/ui/Panel";
import { Button, ButtonLink } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Field, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { VisitorForm } from "@/components/visitors/VisitorForm";
import { VisitTimeline } from "@/components/visitors/VisitTimeline";
import { PassModal } from "@/components/visitors/VisitorPass";

export function VisitRecord({ visit, backHref, backLabel, canEdit, canCancel }) {
  const { actions } = useStore();
  const { officeName, postName, userName } = useLookups();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const [showPass, setShowPass] = useState(false);

  const editable = canEdit && visit.status === "expected";
  const cancellable = canCancel && visit.status === "expected";

  const save = (values) => {
    const res = actions.update(visit.id, values);
    if (!res.ok) toast({ title: "Changes not saved", description: res.error, tone: "error" });
    else {
      toast({ title: "Registration updated", description: "Security will see the updated details." });
      setEditing(false);
    }
    return res;
  };

  const confirmCancel = () => {
    const res = actions.cancel(visit.id, reason);
    if (!res.ok) return toast({ title: "Could not cancel", description: res.error, tone: "error" });
    toast({ title: "Registration cancelled", description: `${visit.fullName} will not be admitted.`, tone: "info" });
    setCancelling(false);
  };

  return (
    <>
      <ButtonLink href={backHref} variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3 mb-3">
        {backLabel}
      </ButtonLink>
      <PageHeader
        eyebrow={`Reference ${visit.ref}`}
        title={visit.fullName}
        description={visit.organisation || "Private visitor"}
        actions={
          <>
            <StatusBadge status={visit.status} size="lg" />
            {visit.pass && (
              <Button variant="secondary" icon={Printer} onClick={() => setShowPass(true)}>
                View pass
              </Button>
            )}
            {cancellable && (
              <Button variant="danger" icon={Ban} onClick={() => setCancelling(true)}>
                Cancel visit
              </Button>
            )}
            {editable && (
              <Button icon={Pencil} onClick={() => setEditing(true)}>
                Update
              </Button>
            )}
          </>
        }
      />

      {visit.status === "cancelled" && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-danger-700/20 bg-danger-50 px-5 py-4">
          <CircleSlash size={18} className="mt-0.5 shrink-0 text-danger-700" />
          <div className="text-sm">
            <p className="font-semibold text-danger-700">Registration cancelled — visitor will not be admitted</p>
            <p className="text-ink-muted">
              {visit.cancellation?.reason} · {userName(visit.cancellation?.by)}, {formatTimestamp(visit.cancellation?.at)}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Visit details" />
            <div className="px-5 py-5">
              <DescriptionList
                items={[
                  { label: "Phone number", value: visit.phone },
                  { label: "Organisation", value: visit.organisation },
                  { label: "Visiting", value: visit.hostName },
                  { label: "Office", value: officeName(visit.officeId) },
                  { label: "Purpose", value: visit.purpose },
                  { label: "Expected", value: `${formatDateLong(visit.date)}, ${formatTime(visit.time)}` },
                  { label: "Security entrance", value: postName(visit.postId) },
                  { label: "Registered by", value: `${userName(visit.registeredBy)}, ${formatTimestamp(visit.registeredAt)}` },
                  visit.notes && { label: "Notes for security", value: visit.notes, wide: true },
                ]}
              />
            </div>
          </Panel>

          {visit.pass && (
            <Panel>
              <PanelHeader title="Admission" icon={IdCard} />
              <div className="px-5 py-5">
                <DescriptionList
                  items={[
                    { label: "Pass number", value: <span className="font-mono font-semibold">{visit.pass.number}</span> },
                    { label: "Admitted at", value: postName(visit.pass.postId) },
                    { label: "Checked in", value: formatTimestamp(visit.checkInAt) },
                    { label: "Checked out", value: visit.checkOutAt ? formatTimestamp(visit.checkOutAt) : "Still on premises" },
                    { label: "Identity verified", value: `${visit.verification.idType} ending ${visit.verification.idLast4}` },
                    { label: "Admitting officer", value: userName(visit.pass.issuedBy) },
                    { label: "Time on premises", value: formatDuration(minutesBetween(visit.checkInAt, visit.checkOutAt ?? undefined)) },
                    visit.checkedOutBy && { label: "Exit recorded by", value: userName(visit.checkedOutBy) },
                  ]}
                />
              </div>
            </Panel>
          )}
        </div>

        <Panel>
          <PanelHeader title="Audit trail" description="Every action on this record" />
          <div className="px-5 py-5">
            <VisitTimeline visitId={visit.id} />
          </div>
        </Panel>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Update registration" description={`${visit.ref} · ${visit.fullName}`} size="xl" className="[&>div:nth-child(2)]:p-0">
        <VisitorForm initial={visit} onSubmit={save} submitLabel="Save changes" onCancel={() => setEditing(false)} />
      </Modal>

      <Modal
        open={cancelling}
        onClose={() => setCancelling(false)}
        title="Cancel this registration?"
        description="The visitor will be removed from the expected list and security will refuse admission."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelling(false)}>
              Keep registration
            </Button>
            <Button variant="danger" icon={Ban} onClick={confirmCancel}>
              Cancel visit
            </Button>
          </>
        }
      >
        <Field label="Reason" htmlFor="reason" optional hint="Recorded in the audit log.">
          <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Meeting rescheduled" rows={3} />
        </Field>
      </Modal>

      <PassModal visit={visit} open={showPass} onClose={() => setShowPass(false)} />
    </>
  );
}

export function VisitNotFound({ backHref }) {
  return (
    <Panel>
      <EmptyState icon={SearchX} title="Visitor record not found" description="It may belong to another office, or the demo data may have been reset." action={<ButtonLink href={backHref} variant="secondary" size="sm">Back to visitors</ButtonLink>} />
    </Panel>
  );
}

export function StaffVisitorDetail() {
  const { id } = useParams();
  const { state, user } = useStore();
  const visit = state.visits.find((v) => v.id === id && v.officeId === user.officeId);
  if (!visit) return <VisitNotFound backHref="/staff/visitors" />;
  return <VisitRecord visit={visit} backHref="/staff/visitors" backLabel="All visitors" canEdit canCancel />;
}
