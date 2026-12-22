"use client";

import { useMemo, useState } from "react";
import { Wand2 } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { validateVisitInput } from "@/lib/domain";
import { DEMO_REGISTRATIONS, PURPOSES } from "@/lib/seed";
import { todayISO } from "@/lib/utils";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export const EMPTY_VISIT = {
  fullName: "",
  phone: "",
  organisation: "",
  hostName: "",
  purpose: "",
  date: "",
  time: "",
  postId: "",
  notes: "",
};

function Section({ step, title, description, children }) {
  return (
    <div className="grid gap-x-10 gap-y-4 border-b border-line px-5 py-6 last:border-0 sm:px-6 lg:grid-cols-[220px_1fr]">
      <div>
        <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase">Step {step}</p>
        <h3 className="mt-1 text-[15px] font-semibold text-ink">{title}</h3>
        {description && <p className="mt-1 text-[13px] text-ink-muted">{description}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}

export function VisitorForm({ initial = EMPTY_VISIT, onSubmit, submitLabel = "Register visitor", onCancel, demoFill = false, demoIndex = 0 }) {
  const { state, user } = useStore();
  const { offices } = useLookups();
  const [values, setValues] = useState(() => ({ ...EMPTY_VISIT, date: todayISO(), ...initial, postId: initial.postId ?? "" }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const office = offices[user.officeId];
  const hostSuggestions = useMemo(() => {
    const staff = state.users.filter((u) => u.officeId === user.officeId && u.role === "staff").map((u) => `${u.name} (${u.title})`);
    return [office?.principal, ...staff].filter(Boolean);
  }, [state.users, user.officeId, office]);

  const set = (key) => (e) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const fillDemo = () => {
    const d = DEMO_REGISTRATIONS[demoIndex % DEMO_REGISTRATIONS.length];
    setValues({ ...EMPTY_VISIT, ...d, date: todayISO() });
    setErrors({});
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validateVisitInput(state, values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setSubmitting(true);
    const result = onSubmit(values);
    setSubmitting(false);
    if (result?.ok && result.reset) setValues({ ...EMPTY_VISIT, date: todayISO() });
  };

  const activePosts = state.posts.filter((p) => p.active);

  return (
    <form onSubmit={submit} noValidate>
      {demoFill && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-gold-100/40 px-5 py-3 sm:px-6">
          <p className="text-[13px] text-ink-muted">
            Demonstration: pre-fill this form with sample visitor {(demoIndex % DEMO_REGISTRATIONS.length) + 1} of {DEMO_REGISTRATIONS.length}.
          </p>
          <Button size="sm" variant="secondary" icon={Wand2} onClick={fillDemo}>
            Fill demo visitor
          </Button>
        </div>
      )}

      <Section step="1" title="Visitor details" description="As shown on the visitor's identification document.">
        <Field label="Full name" htmlFor="fullName" error={errors.fullName} className="sm:col-span-2">
          <Input id="fullName" autoComplete="off" value={values.fullName} onChange={set("fullName")} invalid={!!errors.fullName} placeholder="e.g. Chukwuemeka Nwosu" />
        </Field>
        <Field label="Phone number" htmlFor="phone" error={errors.phone} hint="Nigerian mobile number">
          <Input id="phone" type="tel" inputMode="tel" value={values.phone} onChange={set("phone")} invalid={!!errors.phone} placeholder="0803 123 4567" />
        </Field>
        <Field label="Organisation" htmlFor="organisation" optional>
          <Input id="organisation" value={values.organisation ?? ""} onChange={set("organisation")} placeholder="Company, agency or association" />
        </Field>
      </Section>

      <Section step="2" title="Visit details" description={`Registered under ${office?.name}.`}>
        <Field label="Person or office being visited" htmlFor="hostName" error={errors.hostName}>
          <Input id="hostName" list="host-suggestions" value={values.hostName} onChange={set("hostName")} invalid={!!errors.hostName} placeholder="Start typing or choose" />
          <datalist id="host-suggestions">
            {hostSuggestions.map((h) => (
              <option key={h} value={h} />
            ))}
          </datalist>
        </Field>
        <Field label="Purpose of visit" htmlFor="purpose" error={errors.purpose}>
          <Select id="purpose" value={values.purpose} onChange={set("purpose")} invalid={!!errors.purpose}>
            <option value="">Select purpose…</option>
            {PURPOSES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </Field>
        <Field label="Notes for security" htmlFor="notes" optional className="sm:col-span-2">
          <Textarea id="notes" value={values.notes ?? ""} onChange={set("notes")} placeholder="Anything security should know, e.g. equipment being brought in." rows={2} />
        </Field>
      </Section>

      <Section step="3" title="Arrival" description="Visitors can only be admitted on the registered date.">
        <Field label="Expected visit date" htmlFor="date" error={errors.date}>
          <Input id="date" type="date" min={todayISO()} value={values.date} onChange={set("date")} invalid={!!errors.date} />
        </Field>
        <Field label="Expected arrival time" htmlFor="time" error={errors.time}>
          <Input id="time" type="time" value={values.time} onChange={set("time")} invalid={!!errors.time} />
        </Field>
        <Field label="Security entrance" htmlFor="postId" error={errors.postId} hint="Restricts admission to officers at this post." className="sm:col-span-2">
          <Select id="postId" value={values.postId ?? ""} onChange={set("postId")}>
            {state.settings.allowAnyEntrance && <option value="">Any entrance</option>}
            {activePosts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.location}
              </option>
            ))}
          </Select>
        </Field>
      </Section>

      <div className="flex flex-col-reverse gap-2 border-t border-line bg-canvas/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
