"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, Eye, UserPlus } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { formatDateLong, formatTime, todayISO } from "@/lib/utils";
import { DescriptionList, PageHeader, Panel } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { VisitorForm } from "@/components/visitors/VisitorForm";

export function RegisterVisitor() {
  const { state, user, actions } = useStore();
  const { officeName, postName } = useLookups();
  const router = useRouter();
  const toast = useToast();
  const [created, setCreated] = useState(null);
  const [formKey, setFormKey] = useState(0);

  // Cycle through the demo visitors based on how many this user has registered
  // since the demo data was seeded (seeded records have numeric ids).
  const demoIndex = state.visits.filter((v) => v.registeredBy === user.id && !/^vis_\d+$/.test(v.id)).length;

  const submit = (values) => {
    const res = actions.register(values);
    if (!res.ok) {
      toast({ title: "Registration not saved", description: res.error, tone: "error" });
      return res;
    }
    toast({ title: "Visitor registered", description: `${res.visit.fullName} is now on the expected list.` });
    setCreated(res.visit);
    return res;
  };

  return (
    <>
      <PageHeader
        eyebrow={officeName(user.officeId)}
        title="Register a visitor"
        description="Registered visitors appear on the expected list at the selected security post. Security will verify identity before admitting them."
      />

      {created ? (
        <Panel className="np-fade-in overflow-hidden">
          <div className="flex items-start gap-4 border-b border-line bg-ok-50/60 px-6 py-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ok-700 text-white">
              <CircleCheck size={20} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-ink">{created.fullName} has been registered</h2>
              <p className="text-sm text-ink-muted">
                Reference <span className="font-mono font-semibold text-ink">{created.ref}</span>. Security at {created.postId ? postName(created.postId) : "any entrance"} can now verify and admit this visitor.
              </p>
            </div>
          </div>
          <div className="px-6 py-6">
            <DescriptionList
              columns={3}
              items={[
                { label: "Phone", value: created.phone },
                { label: "Organisation", value: created.organisation },
                { label: "Visiting", value: created.hostName },
                { label: "Purpose", value: created.purpose },
                { label: "Expected", value: `${formatDateLong(created.date)}, ${formatTime(created.time)}` },
                { label: "Entrance", value: postName(created.postId) },
              ]}
            />
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-line bg-canvas/60 px-6 py-4 sm:flex-row sm:justify-end">
            <Button variant="secondary" icon={Eye} onClick={() => router.push(`/staff/visitors/${created.id}`)}>
              View record
            </Button>
            <Button
              icon={UserPlus}
              onClick={() => {
                setCreated(null);
                setFormKey((k) => k + 1);
              }}
            >
              Register another visitor
            </Button>
          </div>
        </Panel>
      ) : (
        <Panel className="overflow-hidden">
          <VisitorForm key={formKey} onSubmit={submit} demoFill demoIndex={demoIndex} initial={{ date: todayISO() }} />
        </Panel>
      )}
    </>
  );
}
