"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Single-series column chart. One hue (navy), recessive gridlines, hover tooltip,
 * and a visually hidden table for screen readers.
 */
export function ColumnChart({ data, height = 220, valueLabel = "visits", highlightLast = true }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const nice = Math.ceil(max / 5) * 5 || 5;
  const ticks = [0, nice / 2, nice];

  return (
    <div className="relative">
      <div className="flex" style={{ height }}>
        <div className="flex w-8 flex-col justify-between pb-6 text-right text-[11px] text-ink-subtle tabular-nums" aria-hidden>
          {[...ticks].reverse().map((t) => (
            <span key={t} className="-translate-y-1.5 pr-2">{t}</span>
          ))}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between" aria-hidden>
            {ticks.map((t) => (
              <div key={t} className={cn("border-t", t === 0 ? "border-line-strong" : "border-dashed border-line")} />
            ))}
          </div>
          <div className="absolute inset-x-0 top-0 bottom-6 flex items-end gap-[2px]">
            {data.map((d, i) => {
              const isLast = highlightLast && i === data.length - 1;
              return (
                <div
                  key={d.key}
                  className="group relative flex h-full flex-1 items-end justify-center"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                >
                  <div
                    className={cn("w-full max-w-[28px] rounded-t transition-colors", isLast ? "bg-gold-500" : hover === i ? "bg-navy-700" : "bg-navy-900")}
                    style={{ height: `${(d.value / nice) * 100}%`, minHeight: d.value ? 2 : 0 }}
                  />
                  {hover === i && (
                    <div className="pointer-events-none absolute bottom-full z-10 mb-2 rounded-md bg-navy-950 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg" style={{ bottom: `${(d.value / nice) * 100}%` }}>
                      <p className="font-semibold">{d.tooltip ?? d.label}</p>
                      <p className="text-white/70 tabular-nums">
                        {d.value} {valueLabel}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex h-6 items-end gap-[2px]" aria-hidden>
            {data.map((d, i) => (
              <span key={d.key} className="flex-1 truncate text-center text-[10px] text-ink-subtle">
                {data.length <= 16 || i % 2 === 0 ? d.label : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
      <table className="sr-only">
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th>{d.tooltip ?? d.label}</th>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ranked horizontal bars with direct labels. Good for categories with long names. */
export function BarList({ data, valueFormat = (v) => v, empty = "No data" }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="py-6 text-center text-sm text-ink-muted">{empty}</p>;
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.key} title={`${d.label}: ${valueFormat(d.value)}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate text-ink">{d.label}</span>
            <span className="shrink-0 font-semibold text-ink tabular-nums">{valueFormat(d.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-navy-50">
            <div className="h-full rounded-full bg-navy-800" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
