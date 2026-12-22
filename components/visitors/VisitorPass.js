"use client";

import { Printer } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { formatDate, formatTimestamp } from "@/lib/utils";
import { LogoMark } from "@/components/ui/Logo";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

/** The physical pass. Sized like a badge insert (~ 86 × 125 mm) and printed in the same proportions. */
export function VisitorPass({ visit }) {
  const { state } = useStore();
  const { officeName, postName, userName } = useLookups();
  const pass = visit.pass;
  return (
    <div className="np-print-area mx-auto w-[340px] overflow-hidden rounded-xl border border-line-strong bg-white shadow-[0_1px_0_rgba(0,0,0,0.02),0_12px_32px_-12px_rgba(11,25,48,0.35)]">
      <div className="relative bg-navy-900 px-5 pt-5 pb-4 text-white">
        <div className="flex items-center gap-2.5">
          <LogoMark size={34} tone="dark" />
          <div className="leading-tight">
            <p className="font-serif text-lg font-semibold">
              Nass<span className="text-gold-500">Pass</span>
            </p>
            <p className="text-[10px] tracking-[0.14em] text-white/60 uppercase">{state.settings.institution}</p>
          </div>
        </div>
        <div className="mt-4 flex items-end justify-between gap-3">
          <span className="font-serif text-[34px] leading-none font-bold tracking-wide text-gold-500">VISITOR</span>
          <span className="pb-0.5 text-right text-[10px] leading-tight tracking-[0.14em] text-white/60 uppercase">
            Valid only
            <br />
            <span className="text-[13px] font-semibold tracking-normal text-white normal-case">{formatDate(visit.date, { year: undefined })}</span>
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gold-500" />
      </div>

      <div className="px-5 pt-5 pb-4">
        <p className="text-[10px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">Visitor name</p>
        <p className="mt-0.5 font-serif text-[22px] leading-tight font-semibold text-navy-900">{visit.fullName}</p>
        {visit.organisation && <p className="text-[13px] text-ink-muted">{visit.organisation}</p>}

        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-dashed border-line-strong pt-4 text-[13px]">
          <PassField label="Visiting" value={visit.hostName} wide />
          <PassField label="Office" value={officeName(visit.officeId)} wide />
          <PassField label="Date" value={formatDate(visit.date)} />
          <PassField label="Check-in" value={formatTimestamp(pass.issuedAt, { withDate: false })} />
          <PassField label="Security post" value={postName(pass.postId)} wide />
        </div>
      </div>

      <div className="border-t border-line bg-canvas px-5 py-3.5">
        <p className="text-[10px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">Pass number</p>
        <p className="mt-0.5 font-mono text-[22px] font-bold tracking-wider text-navy-900">{pass.number}</p>
        <div className="mt-2 flex items-center justify-between text-[10px] text-ink-subtle">
          <span>Issued by {userName(pass.issuedBy)}</span>
          <span>Ref {visit.ref}</span>
        </div>
      </div>
      <p className="bg-navy-900 px-5 py-2 text-center text-[10px] tracking-wide text-white/70">Display at all times · Return to security on exit</p>
    </div>
  );
}

function PassField({ label, value, wide }) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <p className="text-[10px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">{label}</p>
      <p className="mt-0.5 font-medium text-ink">{value}</p>
    </div>
  );
}

export function printPass() {
  const areas = document.querySelectorAll(".np-print-area");
  const pass = areas[areas.length - 1];
  if (!pass) return;
  const root = document.createElement("div");
  root.id = "np-print-root";
  root.appendChild(pass.cloneNode(true));
  document.body.appendChild(root);
  document.body.classList.add("np-printing");
  let cleaned = false;
  const done = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove("np-printing");
    root.remove();
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
}

export function PassModal({ visit, open, onClose, heading = "Visitor pass", description, footerExtra }) {
  if (!visit?.pass) return null;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={heading}
      description={description}
      size="md"
      footer={
        <>
          {footerExtra}
          <Button variant="secondary" onClick={onClose}>Done</Button>
          <Button icon={Printer} onClick={printPass}>Print pass</Button>
        </>
      }
    >
      <div className="rounded-lg bg-canvas py-6">
        <VisitorPass visit={visit} />
      </div>
    </Modal>
  );
}
