"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  CircleSlash,
  Clock,
  IdCard,
  LogOut,
  MapPin,
  Phone,
  Printer,
  ScanSearch,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useLookups, useStore, useVisibleVisits } from "@/lib/store";
import { admissionBlocker } from "@/lib/domain";
import { ID_TYPES } from "@/lib/seed";
import { cn, formatDateLong, formatTime, formatTimestamp, isoDate, matches, relativeDay, todayISO } from "@/lib/utils";
import { PageHeader, Panel } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { PassModal } from "@/components/visitors/VisitorPass";
import { CheckOutDialog } from "./CheckOutDialog";
import { byDateTime } from "../shared";

const STATUS_ORDER = { expected: 0, checked_in: 1, checked_out: 2, cancelled: 3 };

export function VerifyVisitor() {
  const params = useSearchParams();
  const { state, user } = useStore();
  const { officeName, postName, posts } = useLookups();
  const visible = useVisibleVisits();
  const inputRef = useRef(null);

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [dateScope, setDateScope] = useState("today");
  const [postScope, setPostScope] = useState("visible");
  const [selectedId, setSelectedId] = useState(params.get("id"));

  useEffect(() => {
    if (!selectedId) inputRef.current?.focus();
  }, [selectedId]);

  const today = todayISO();
  const results = useMemo(() => {
    if (!query.trim() && dateScope === "recent") return [];
    return visible
      .filter((v) => (dateScope === "today" ? v.date === today : dateScope === "tomorrow" ? v.date === isoDate(1) : v.date >= isoDate(-1)))
      .filter((v) => (postScope === "mine" ? v.postId === user.postId : postScope === "any" ? !v.postId : true))
      .filter((v) => matches(`${v.fullName} ${v.hostName} ${officeName(v.officeId)} ${v.organisation ?? ""} ${v.ref}`, query))
      .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || byDateTime(a, b));
  }, [visible, query, dateScope, postScope, today, user.postId, officeName]);

  // A name that only matches a visitor assigned to another post: tell the officer where to send them.
  const elsewhere = useMemo(() => {
    if (query.trim().length < 3 || results.length) return [];
    const ids = new Set(visible.map((v) => v.id));
    return state.visits.filter((v) => !ids.has(v.id) && v.date === today && v.status === "expected" && matches(v.fullName, query));
  }, [query, results.length, visible, state.visits, today]);

  const selected = selectedId ? visible.find((v) => v.id === selectedId) : null;

  const select = (id) => setSelectedId(id);
  const clear = () => setSelectedId(null);

  return (
    <>
      <PageHeader
        eyebrow={postName(user.postId)}
        title="Verify visitor"
        description="Search the expected list, confirm the visitor's identity, then approve entry to issue a pass."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        {/* Search & results */}
        <div className={cn("min-w-0 space-y-4", selected && "hidden lg:block")}>
          <Panel className="p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (results[0]) select(results[0].id);
              }}
            >
              <Input
                ref={inputRef}
                size="lg"
                icon={Search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Visitor name or host…"
                aria-label="Search by visitor name or host"
                autoComplete="off"
                spellCheck={false}
              />
            </form>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Select value={dateScope} onChange={(e) => setDateScope(e.target.value)} aria-label="Expected date">
                <option value="today">Today</option>
                <option value="tomorrow">Tomorrow</option>
                <option value="recent">Any date</option>
              </Select>
              <Select value={postScope} onChange={(e) => setPostScope(e.target.value)} aria-label="Security post">
                <option value="visible">All my entrances</option>
                <option value="mine">{posts[user.postId]?.code} only</option>
                <option value="any">Any entrance only</option>
              </Select>
            </div>
          </Panel>

          <Panel>
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">{query ? "Matches" : "Expected at this post"}</p>
              <p className="text-xs text-ink-subtle tabular-nums">{results.length}</p>
            </div>
            {results.length ? (
              <ul className="max-h-[560px] divide-y divide-line overflow-y-auto">
                {results.map((v, i) => (
                  <li key={v.id}>
                    <button
                      onClick={() => select(v.id)}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                        selectedId === v.id ? "bg-navy-50" : "hover:bg-navy-50/50",
                        v.status === "cancelled" && "opacity-70",
                      )}
                    >
                      <span className={cn("h-9 w-1 shrink-0 rounded-full", selectedId === v.id ? "bg-gold-500" : "bg-transparent")} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-ink">{v.fullName}</span>
                        <span className="block truncate text-[13px] text-ink-muted">
                          {relativeDay(v.date)} {formatTime(v.time)} · {v.hostName}
                        </span>
                      </span>
                      <span className="flex flex-col items-end gap-1">
                        <StatusBadge status={v.status} />
                        {i === 0 && query && <span className="text-[10px] text-ink-subtle">Enter ↵</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-semibold text-ink">No matching visitor</p>
                <p className="mt-1 text-[13px] text-ink-muted">Check the spelling, or widen the date filter. Unregistered visitors must be registered by the host office.</p>
                {elsewhere.length > 0 && (
                  <div className="mt-4 rounded-md border border-warn-700/20 bg-warn-50 px-3 py-2.5 text-left text-[13px] text-warn-700">
                    {elsewhere.map((v) => (
                      <p key={v.id}>
                        <strong>{v.fullName}</strong> is expected at <strong>{postName(v.postId)}</strong>. Direct the visitor there.
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Panel>
        </div>

        {/* Verification */}
        <div className="min-w-0">
          {selected ? (
            <VerificationPanel key={selected.id} visit={selected} onBack={clear} />
          ) : (
            <Panel className="hidden h-full min-h-[420px] flex-col items-center justify-center px-8 text-center lg:flex">
              <span className="grid size-14 place-items-center rounded-full bg-navy-50 text-navy-700">
                <ScanSearch size={26} />
              </span>
              <p className="mt-4 text-lg font-semibold text-ink">Find the visitor to begin</p>
              <p className="mt-1 max-w-sm text-sm text-ink-muted">Type the name given by the visitor. Select the matching record, check their ID against it, then approve entry.</p>
              <ol className="mt-6 flex flex-wrap justify-center gap-2 text-[13px] text-ink-muted">
                {["Search", "Verify identity", "Approve entry", "Issue pass"].map((s, i) => (
                  <li key={s} className="flex items-center gap-2 rounded-full border border-line px-3 py-1">
                    <span className="grid size-5 place-items-center rounded-full bg-navy-900 text-[11px] font-bold text-white">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}

function Detail({ icon: Icon, label, children, large }) {
  return (
    <div className="flex gap-3">
      <Icon size={18} className="mt-0.5 shrink-0 text-ink-subtle" aria-hidden />
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wide text-ink-subtle uppercase">{label}</p>
        <p className={cn("text-ink", large ? "text-lg font-semibold" : "text-[15px]")}>{children || <span className="text-ink-subtle">—</span>}</p>
      </div>
    </div>
  );
}

function VerificationPanel({ visit, onBack }) {
  const { state, user, actions } = useStore();
  const { officeName, postName, userName } = useLookups();
  const toast = useToast();
  const [idType, setIdType] = useState("");
  const [idLast4, setIdLast4] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [passOpen, setPassOpen] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const blocker = admissionBlocker(state, user, visit);
  const ready = idType && /^\w{4}$/.test(idLast4) && confirmed;

  const approve = () => {
    setError("");
    const res = actions.admit(visit.id, { idType, idLast4, confirmed });
    if (!res.ok) return setError(res.error);
    toast({ title: "Entry approved", description: `Pass ${res.visit.pass.number} issued to ${visit.fullName}.` });
    setPassOpen(true);
  };

  return (
    <Panel className="np-fade-in overflow-hidden">
      {/* Identity header */}
      <div className="border-b border-line px-5 py-5 sm:px-6">
        <button onClick={onBack} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted hover:text-ink lg:hidden">
          <ArrowLeft size={14} /> Back to search
        </button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-gold-600 uppercase">Reference {visit.ref}</p>
            <h2 className="mt-1 font-serif text-[30px] leading-tight font-semibold text-navy-900">{visit.fullName}</h2>
            <p className="text-[15px] text-ink-muted">{visit.organisation || "Private visitor"}</p>
          </div>
          <StatusBadge status={visit.status} size="lg" />
        </div>
      </div>

      <div className="grid gap-x-8 gap-y-5 px-5 py-6 sm:grid-cols-2 sm:px-6">
        <Detail icon={Phone} label="Phone number" large>{visit.phone}</Detail>
        <Detail icon={Clock} label="Expected arrival" large>
          {relativeDay(visit.date)}, {formatTime(visit.time)}
        </Detail>
        <Detail icon={UserRound} label="Visiting">{visit.hostName}</Detail>
        <Detail icon={Building2} label="Office">{officeName(visit.officeId)}</Detail>
        <Detail icon={BadgeCheck} label="Purpose of visit">{visit.purpose}</Detail>
        <Detail icon={MapPin} label="Assigned entrance">{postName(visit.postId)}</Detail>
        {visit.notes && (
          <div className="rounded-md border border-line bg-canvas px-4 py-3 text-sm sm:col-span-2">
            <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">Notes from host office</p>
            <p className="mt-1 text-ink">{visit.notes}</p>
          </div>
        )}
        <p className="text-[13px] text-ink-subtle sm:col-span-2">
          Registered by {userName(visit.registeredBy)} on {formatTimestamp(visit.registeredAt)}
        </p>
      </div>

      {/* Action area */}
      <div className="border-t border-line bg-canvas/60 px-5 py-6 sm:px-6">
        {visit.status === "expected" && !blocker && (
          <div>
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              <IdCard size={18} className="text-navy-700" /> Verify identity
            </h3>
            <p className="mt-0.5 text-[13px] text-ink-muted">Inspect the visitor&apos;s ID. The name must match the registration exactly.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_160px]">
              <Field label="ID presented" htmlFor="idType">
                <Select id="idType" value={idType} onChange={(e) => setIdType(e.target.value)}>
                  <option value="">Select ID type…</option>
                  {ID_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Last 4 of ID no." htmlFor="idLast4">
                <Input id="idLast4" value={idLast4} maxLength={4} onChange={(e) => setIdLast4(e.target.value.replace(/[^a-z0-9]/gi, "").toUpperCase())} placeholder="e.g. 4821" className="font-mono tracking-widest uppercase" autoComplete="off" />
              </Field>
            </div>
            <div className="mt-4 rounded-md border border-line bg-white px-4 py-3">
              <Checkbox
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                label={`I confirm the person present is ${visit.fullName}`}
                description="Photo and name on the ID match the visitor and this registration."
              />
            </div>
            {error && <p className="mt-3 rounded-md bg-danger-50 px-3 py-2 text-[13px] text-danger-700" role="alert">{error}</p>}
            <Button variant="success" size="xl" icon={ShieldCheck} className="mt-5 w-full" disabled={!ready} onClick={approve}>
              Approve entry &amp; issue pass
            </Button>
            <p className="mt-2 text-center text-xs text-ink-subtle">
              Recorded as {user.name} · {postName(user.postId)}
            </p>
          </div>
        )}

        {visit.status === "expected" && blocker && (
          <Blocked tone={visit.status === "cancelled" ? "danger" : "warn"} title="Do not admit" message={blocker} />
        )}

        {visit.status === "cancelled" && (
          <Blocked tone="danger" title="Registration cancelled — do not admit" message={`${visit.cancellation?.reason ?? "Cancelled by host office"}. Cancelled by ${userName(visit.cancellation?.by)}, ${formatTimestamp(visit.cancellation?.at)}.`} />
        )}

        {visit.status === "checked_in" && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-md border border-ok-700/20 bg-ok-50 px-4 py-3.5">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-ok-700" />
              <div className="text-sm">
                <p className="font-semibold text-ok-700">Admitted · pass {visit.pass.number}</p>
                <p className="text-ink-muted">
                  Checked in {formatTimestamp(visit.checkInAt)} at {postName(visit.pass.postId)} by {userName(visit.pass.issuedBy)}. ID: {visit.verification.idType} ending {visit.verification.idLast4}.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" size="lg" icon={Printer} className="flex-1" onClick={() => setPassOpen(true)}>
                View / print pass
              </Button>
              <Button size="lg" icon={LogOut} className="flex-1" onClick={() => setCheckingOut(true)}>
                Record exit
              </Button>
            </div>
          </div>
        )}

        {visit.status === "checked_out" && (
          <div className="flex items-start gap-3 rounded-md border border-line bg-white px-4 py-3.5 text-sm">
            <BadgeCheck size={20} className="mt-0.5 shrink-0 text-navy-600" />
            <div>
              <p className="font-semibold text-ink">Visit complete</p>
              <p className="text-ink-muted">
                In {formatTimestamp(visit.checkInAt, { withDate: false })}, out {formatTimestamp(visit.checkOutAt, { withDate: false })} on {formatDateLong(visit.date)}. Pass {visit.pass.number} returned. A new visit requires a new registration.
              </p>
            </div>
          </div>
        )}
      </div>

      <PassModal
        visit={visit}
        open={passOpen}
        onClose={() => setPassOpen(false)}
        heading={visit.status === "checked_in" ? "Entry approved — visitor pass" : "Visitor pass"}
        description={`Hand the pass to ${visit.fullName}. It must be returned on exit.`}
      />
      {checkingOut && <CheckOutDialog visit={visit} onClose={() => setCheckingOut(false)} />}
    </Panel>
  );
}

function Blocked({ title, message, tone }) {
  const danger = tone === "danger";
  const Icon = danger ? CircleSlash : AlertTriangle;
  return (
    <div className={cn("flex items-start gap-3 rounded-md border px-4 py-4", danger ? "border-danger-700/25 bg-danger-50" : "border-warn-700/25 bg-warn-50")}>
      <Icon size={22} className={cn("mt-0.5 shrink-0", danger ? "text-danger-700" : "text-warn-700")} />
      <div>
        <p className={cn("text-[15px] font-semibold", danger ? "text-danger-700" : "text-warn-700")}>{title}</p>
        <p className="mt-0.5 text-sm text-ink">{message}</p>
      </div>
    </div>
  );
}
