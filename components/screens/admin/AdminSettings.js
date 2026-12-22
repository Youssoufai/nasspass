"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { useStore } from "@/lib/store";
import { PageHeader, Panel, PanelHeader } from "@/components/ui/Panel";
import { Field, Input, Toggle } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { DemoPanel, ProfilePanel } from "../staff/StaffSettings";

export function AdminSettings() {
  const { state, actions } = useStore();
  const toast = useToast();
  const [s, setS] = useState(state.settings);
  const dirty = JSON.stringify(s) !== JSON.stringify(state.settings);
  const set = (k) => (v) => setS((x) => ({ ...x, [k]: v }));

  const save = () => {
    const res = actions.saveSettings(s);
    if (!res.ok) return toast({ title: "Not saved", description: res.error, tone: "error" });
    toast({ title: "Configuration saved", description: "Changes are recorded in the audit log." });
  };

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="System configuration"
        description="Admission rules and pass settings that apply to every security post."
        actions={<Button icon={Save} disabled={!dirty} onClick={save}>Save changes</Button>}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Admission rules" />
            <div className="divide-y divide-line px-5">
              <Toggle checked={s.requireIdCheck} onChange={set("requireIdCheck")} label="Require identity check before admission" description="Officers must record the ID type and last four characters, and confirm identity." />
              <Toggle checked={s.sameDayAdmissionOnly} onChange={set("sameDayAdmissionOnly")} label="Admit only on the registered date" description="Visitors registered for another day are refused." />
              <Toggle checked={s.restrictOfficersToPost} onChange={set("restrictOfficersToPost")} label="Restrict officers to their assigned post" description="Officers see and admit only visitors for their post or any entrance." />
              <Toggle checked={s.allowAnyEntrance} onChange={set("allowAnyEntrance")} label="Allow 'Any entrance' registrations" description="Staff may register visitors without assigning a specific post." />
            </div>
          </Panel>
          <Panel>
            <PanelHeader title="Passes & hours" />
            <div className="grid gap-4 px-5 py-5 sm:grid-cols-3">
              <Field label="Pass number prefix" htmlFor="prefix" hint={`e.g. ${s.passPrefix || "NASS"}-261222-4821`}>
                <Input id="prefix" value={s.passPrefix} maxLength={6} onChange={(e) => set("passPrefix")(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))} className="font-mono" />
              </Field>
              <Field label="Visiting hours from" htmlFor="vh-start">
                <Input id="vh-start" type="time" value={s.visitingHours.start} onChange={(e) => set("visitingHours")({ ...s.visitingHours, start: e.target.value })} />
              </Field>
              <Field label="Visiting hours to" htmlFor="vh-end">
                <Input id="vh-end" type="time" value={s.visitingHours.end} onChange={(e) => set("visitingHours")({ ...s.visitingHours, end: e.target.value })} />
              </Field>
            </div>
          </Panel>
        </div>
        <div className="space-y-6">
          <ProfilePanel />
          <DemoPanel />
        </div>
      </div>
    </>
  );
}
