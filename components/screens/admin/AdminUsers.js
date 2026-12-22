"use client";

import { Fragment, useMemo, useState } from "react";
import { Check, Minus, Pencil, Search, UserPlus, Users } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { PERMISSIONS, ROLES, roleHas } from "@/lib/permissions";
import { matches } from "@/lib/utils";
import { Avatar, EmptyState, PageHeader, Panel, PanelHeader } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Segmented, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";

const BLANK = { name: "", title: "", email: "", phone: "", role: "staff", officeId: "", postId: "", serviceNo: "", status: "active" };

function UserDialog({ user, onClose }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const [values, setValues] = useState({ ...BLANK, ...user });
  const [error, setError] = useState("");
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const save = () => {
    const res = actions.saveUser(values);
    if (!res.ok) return setError(res.error);
    toast({ title: user.id ? "User updated" : "User created", description: values.name });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={user.id ? "Edit user" : "Add user"}
      description="Role determines what this person can see and do."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>{user.id ? "Save changes" : "Create user"}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="u-name"><Input id="u-name" value={values.name} onChange={set("name")} /></Field>
        <Field label="Job title" htmlFor="u-title"><Input id="u-title" value={values.title} onChange={set("title")} /></Field>
        <Field label="Official email" htmlFor="u-email"><Input id="u-email" type="email" value={values.email} onChange={set("email")} /></Field>
        <Field label="Phone" htmlFor="u-phone"><Input id="u-phone" value={values.phone} onChange={set("phone")} /></Field>
        <Field label="Service number" htmlFor="u-svc"><Input id="u-svc" value={values.serviceNo} onChange={set("serviceNo")} /></Field>
        <Field label="Status" htmlFor="u-status">
          <Select id="u-status" value={values.status} onChange={set("status")}>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </Select>
        </Field>
        <Field label="Role" htmlFor="u-role" hint={ROLES[values.role]?.description}>
          <Select id="u-role" value={values.role} onChange={set("role")}>
            {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
          </Select>
        </Field>
        {values.role === "staff" && (
          <Field label="Office" htmlFor="u-office">
            <Select id="u-office" value={values.officeId ?? ""} onChange={set("officeId")}>
              <option value="">Select office…</option>
              {state.offices.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </Select>
          </Field>
        )}
        {values.role === "security" && (
          <Field label="Assigned post" htmlFor="u-post">
            <Select id="u-post" value={values.postId ?? ""} onChange={set("postId")}>
              <option value="">Select post…</option>
              {state.posts.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </Field>
        )}
      </div>
      {error && <p className="mt-4 rounded-md bg-danger-50 px-3 py-2 text-[13px] text-danger-700" role="alert">{error}</p>}
    </Modal>
  );
}

function PermissionMatrix() {
  const groups = [...new Set(PERMISSIONS.map((p) => p.group))];
  const roles = Object.keys(ROLES);
  return (
    <Panel className="mt-6">
      <PanelHeader title="Roles & permissions" description="Enforced on every action. Security alone controls admission; staff alone register visitors." />
      <Table>
        <THead>
          <TH>Permission</TH>
          {roles.map((r) => <TH key={r} className="text-center">{ROLES[r].short}</TH>)}
        </THead>
        <tbody>
          {groups.map((g) => (
            <Fragment key={g}>
              <tr className="bg-canvas/60">
                <td colSpan={roles.length + 1} className="px-5 py-2 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase">{g}</td>
              </tr>
              {PERMISSIONS.filter((p) => p.group === g).map((p) => (
                <TR key={p.key}>
                  <TD>{p.label}</TD>
                  {roles.map((r) => (
                    <TD key={r} className="text-center">
                      {roleHas(r, p.key) ? <Check size={16} className="mx-auto text-ok-700" aria-label="Allowed" /> : <Minus size={16} className="mx-auto text-line-strong" aria-label="Not allowed" />}
                    </TD>
                  ))}
                </TR>
              ))}
            </Fragment>
          ))}
        </tbody>
      </Table>
    </Panel>
  );
}

export function AdminUsers() {
  const { state } = useStore();
  const { officeName, postName } = useLookups();
  const [role, setRole] = useState("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);

  const list = useMemo(
    () => state.users.filter((u) => (role === "all" || u.role === role) && matches(`${u.name} ${u.email} ${u.title} ${u.serviceNo}`, query)),
    [state.users, role, query],
  );
  const count = (r) => state.users.filter((u) => r === "all" || u.role === r).length;

  return (
    <>
      <PageHeader eyebrow="Administration" title="Users" description="Legislative staff, security personnel and administrators with access to NassPass." actions={<Button icon={UserPlus} onClick={() => setEditing({})}>Add user</Button>} />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center">
          <div className="lg:w-80">
            <Input icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, email or service number" aria-label="Search users" />
          </div>
          <Segmented
            className="lg:ml-auto"
            value={role}
            onChange={setRole}
            options={[
              { value: "all", label: "All", count: count("all") },
              { value: "staff", label: "Staff", count: count("staff") },
              { value: "security", label: "Security", count: count("security") },
              { value: "admin", label: "Admin", count: count("admin") },
            ]}
          />
        </div>
        {list.length ? (
          <Table>
            <THead>
              <TH>Name</TH>
              <TH>Role</TH>
              <TH>Office / post</TH>
              <TH>Service no.</TH>
              <TH>Status</TH>
              <TH align="right"><span className="sr-only">Edit</span></TH>
            </THead>
            <tbody>
              {list.map((u) => (
                <TR key={u.id} onClick={() => setEditing(u)}>
                  <TD>
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} size={34} tone={u.role === "security" ? "gold" : "navy"} />
                      <div>
                        <p className="font-semibold text-ink">{u.name}</p>
                        <p className="text-[13px] text-ink-muted">{u.email}</p>
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <p>{ROLES[u.role].label}</p>
                    <p className="text-[13px] text-ink-muted">{u.title}</p>
                  </TD>
                  <TD className="max-w-[240px] text-ink-muted">{u.role === "staff" ? officeName(u.officeId) : u.role === "security" ? postName(u.postId) : "All"}</TD>
                  <TD className="font-mono text-[13px] text-ink-muted">{u.serviceNo}</TD>
                  <TD>{u.status === "active" ? <Badge tone="ok">Active</Badge> : <Badge tone="danger">Suspended</Badge>}</TD>
                  <TD align="right"><Pencil size={15} className="ml-auto text-ink-subtle" /></TD>
                </TR>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState icon={Users} title="No users match" />
        )}
      </Panel>
      <PermissionMatrix />
      {editing && <UserDialog user={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
