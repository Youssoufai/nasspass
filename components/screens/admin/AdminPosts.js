"use client";

import { useState } from "react";
import { MapPin, Pencil, Plus, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, todayISO } from "@/lib/utils";
import { Avatar, PageHeader, Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

function PostDialog({ post, onClose }) {
  const { actions } = useStore();
  const toast = useToast();
  const [v, setV] = useState({ name: "", code: "", location: "", active: true, ...post });
  const [error, setError] = useState("");
  const save = () => {
    const res = actions.savePost(v);
    if (!res.ok) return setError(res.error);
    toast({ title: post.id ? "Post updated" : "Post created", description: v.name });
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={post.id ? "Edit security post" : "Add security post"} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Post name" htmlFor="p-name" className="sm:col-span-2"><Input id="p-name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <Field label="Code" htmlFor="p-code"><Input id="p-code" value={v.code} onChange={(e) => setV({ ...v, code: e.target.value.toUpperCase() })} className="font-mono" /></Field>
        <Field label="Status" htmlFor="p-st">
          <Select id="p-st" value={String(v.active)} onChange={(e) => setV({ ...v, active: e.target.value === "true" })}>
            <option value="true">Active</option>
            <option value="false">Closed</option>
          </Select>
        </Field>
        <Field label="Location" htmlFor="p-loc" className="sm:col-span-2"><Input id="p-loc" value={v.location} onChange={(e) => setV({ ...v, location: e.target.value })} /></Field>
      </div>
      {error && <p className="mt-4 rounded-md bg-danger-50 px-3 py-2 text-[13px] text-danger-700">{error}</p>}
    </Modal>
  );
}

export function AdminPosts() {
  const { state } = useStore();
  const [editing, setEditing] = useState(null);
  const today = todayISO();
  return (
    <>
      <PageHeader eyebrow="Administration" title="Security posts" description="Entrances where visitors are verified and admitted. Officers only see visitors for their post or any entrance." actions={<Button icon={Plus} onClick={() => setEditing({})}>Add post</Button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {state.posts.map((p) => {
          const officers = state.users.filter((u) => u.role === "security" && u.postId === p.id);
          const expected = state.visits.filter((v) => v.date === today && v.postId === p.id && v.status === "expected").length;
          const admitted = state.visits.filter((v) => v.date === today && v.pass?.postId === p.id).length;
          const inside = state.visits.filter((v) => v.status === "checked_in" && v.pass?.postId === p.id).length;
          return (
            <Panel key={p.id} className={cn("flex flex-col", !p.active && "opacity-70")}>
              <div className="flex items-start justify-between gap-3 px-5 pt-5">
                <div className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md bg-navy-900 text-gold-500"><ShieldCheck size={18} /></span>
                  <div>
                    <p className="font-semibold text-ink">{p.name}</p>
                    <p className="flex items-center gap-1 text-[13px] text-ink-muted"><MapPin size={12} />{p.location}</p>
                  </div>
                </div>
                <button onClick={() => setEditing(p)} className="rounded p-1.5 text-ink-subtle hover:bg-navy-50 hover:text-ink" aria-label={`Edit ${p.name}`}><Pencil size={15} /></button>
              </div>
              <div className="mt-3 flex gap-2 px-5">
                <Badge>{p.code}</Badge>
                {p.active ? <Badge tone="ok">Open</Badge> : <Badge tone="danger">Closed</Badge>}
              </div>
              <dl className="mt-4 grid grid-cols-3 border-y border-line text-center">
                {[["Expected", expected], ["Admitted", admitted], ["Inside", inside]].map(([l, n]) => (
                  <div key={l} className="border-r border-line py-3 last:border-0">
                    <dt className="text-[11px] text-ink-subtle uppercase">{l}</dt>
                    <dd className="font-serif text-xl font-semibold text-navy-900 tabular-nums">{n}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex-1 px-5 py-4">
                <p className="mb-2 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase">Assigned officers</p>
                {officers.length ? (
                  <ul className="space-y-2">
                    {officers.map((o) => (
                      <li key={o.id} className="flex items-center gap-2 text-sm">
                        <Avatar name={o.name} size={26} tone="gold" />
                        <span className="text-ink">{o.name}</span>
                        <span className="text-[13px] text-ink-subtle">· {o.title}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] text-ink-muted">No officers assigned.</p>
                )}
              </div>
            </Panel>
          );
        })}
      </div>
      {editing && <PostDialog post={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
