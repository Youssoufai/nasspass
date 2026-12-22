"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { ROLES } from "@/lib/permissions";
import { Avatar, DescriptionList, PageHeader, Panel, PanelHeader } from "@/components/ui/Panel";
import { Toggle } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const PREF_KEY = "nasspass:prefs";

function readPrefs() {
  try {
    return { arrivalSms: true, arrivalEmail: false, dailyDigest: true, ...JSON.parse(localStorage.getItem(PREF_KEY) || "{}") };
  } catch {
    return { arrivalSms: true, arrivalEmail: false, dailyDigest: true };
  }
}

export function ProfilePanel() {
  const { user } = useStore();
  const { officeName, postName } = useLookups();
  return (
    <Panel>
      <PanelHeader title="Your account" description="Managed by the ICT Directorate. Contact an administrator to change these details." />
      <div className="flex flex-col gap-6 px-5 py-5 sm:flex-row">
        <Avatar name={user.name} size={64} />
        <DescriptionList
          className="flex-1"
          items={[
            { label: "Name", value: user.name },
            { label: "Role", value: ROLES[user.role].label },
            { label: "Title", value: user.title },
            { label: "Service number", value: user.serviceNo },
            { label: "Email", value: user.email },
            { label: "Phone", value: user.phone },
            user.officeId && { label: "Office", value: officeName(user.officeId) },
            user.postId && { label: "Assigned post", value: postName(user.postId) },
          ]}
        />
      </div>
    </Panel>
  );
}

export function DemoPanel() {
  const { actions } = useStore();
  const toast = useToast();
  return (
    <Panel>
      <PanelHeader title="Demonstration data" description="Restore all sample visitors, users and logs to their starting state." />
      <div className="px-5 py-4">
        <Button
          variant="secondary"
          icon={RotateCcw}
          onClick={() => {
            actions.resetDemo();
            toast({ title: "Demo data reset", tone: "info" });
          }}
        >
          Reset demo data
        </Button>
      </div>
    </Panel>
  );
}

export function StaffSettings() {
  const toast = useToast();
  const [prefs, setPrefs] = useState(readPrefs);
  const set = (k) => (v) => {
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    localStorage.setItem(PREF_KEY, JSON.stringify(next));
    toast({ title: "Preference saved" });
  };
  return (
    <>
      <PageHeader title="Settings" description="Your profile and notification preferences." />
      <div className="grid gap-6 xl:grid-cols-2">
        <ProfilePanel />
        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Notifications" description="How you hear about your visitors." />
            <div className="divide-y divide-line px-5">
              <Toggle checked={prefs.arrivalSms} onChange={set("arrivalSms")} label="SMS when a visitor is admitted" description="Sent to your registered phone number." />
              <Toggle checked={prefs.arrivalEmail} onChange={set("arrivalEmail")} label="Email when a visitor is admitted" />
              <Toggle checked={prefs.dailyDigest} onChange={set("dailyDigest")} label="Morning digest of expected visitors" description="Sent at 7:30 AM on sitting days." />
            </div>
          </Panel>
          <DemoPanel />
        </div>
      </div>
    </>
  );
}
