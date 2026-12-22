"use client";

import { useState } from "react";
import { Building2, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { isoDate } from "@/lib/utils";
import { PageHeader, Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";

function OfficeDialog({ office, onClose }) {
  const { actions } = useStore();
  const toast = useToast();
  const [v, setV] = useState({ name: "", chamber: "Senate", location: "", principal: "", active: true, ...office });
  const [error, setError] = useState("");
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: k === "active" ? e.target.value === "true" : e.target.value }));
  const save = () => {
    const res = actions.saveOffice(v);
    if (!res.ok) return setError(res.error);
    toast({ title: office.id ? "Office updated" : "Office added", description: v.name });
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={office.id ? "Edit office" : "Add office"} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>}>
      <div className="grid gap-4">
        <Field label="Office name" htmlFor="o-name"><Input id="o-name" value={v.name} onChange={set("name")} placeholder="e.g. Office of Sen. …" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Chamber" htmlFor="o-ch">
            <Select id="o-ch" value={v.chamber} onChange={set("chamber")}>
              <option>Senate</option>
              <option>House of Representatives</option>
              <option>Bureaucracy</option>
            </Select>
          </Field>
          <Field label="Status" htmlFor="o-st">
            <Select id="o-st" value={String(v.active)} onChange={set("active")}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </Field>
        </div>
        <Field label="Principal / head" htmlFor="o-pr"><Input id="o-pr" value={v.principal} onChange={set("principal")} /></Field>
        <Field label="Location" htmlFor="o-loc"><Input id="o-loc" value={v.location} onChange={set("location")} placeholder="Building, suite" /></Field>
      </div>
      {error && <p className="mt-4 rounded-md bg-danger-50 px-3 py-2 text-[13px] text-danger-700">{error}</p>}
    </Modal>
  );
}

export function AdminOffices() {
  const { state } = useStore();
  const [editing, setEditing] = useState(null);
  const since = isoDate(-29);
  return (
    <>
      <PageHeader eyebrow="Administration" title="Offices" description="Senators' offices, members' offices, committees and directorates that can register visitors." actions={<Button icon={Plus} onClick={() => setEditing({})}>Add office</Button>} />
      <Panel>
        <Table>
          <THead>
            <TH>Office</TH>
            <TH>Chamber</TH>
            <TH>Location</TH>
            <TH align="right">Staff</TH>
            <TH align="right">Visits (30d)</TH>
            <TH>Status</TH>
          </THead>
          <tbody>
            {state.offices.map((o) => (
              <TR key={o.id} onClick={() => setEditing(o)}>
                <TD>
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-navy-50 text-navy-700"><Building2 size={15} /></span>
                    <div>
                      <p className="font-semibold text-ink">{o.name}</p>
                      <p className="text-[13px] text-ink-muted">{o.principal}</p>
                    </div>
                  </div>
                </TD>
                <TD className="text-ink-muted">{o.chamber}</TD>
                <TD className="text-ink-muted">{o.location}</TD>
                <TD align="right" className="tabular-nums">{state.users.filter((u) => u.officeId === o.id).length}</TD>
                <TD align="right" className="tabular-nums">{state.visits.filter((v) => v.officeId === o.id && v.date >= since && v.checkInAt).length}</TD>
                <TD>{o.active ? <Badge tone="ok">Active</Badge> : <Badge>Inactive</Badge>}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
      </Panel>
      {editing && <OfficeDialog office={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
