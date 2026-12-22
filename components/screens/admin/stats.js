import { isoDate } from "@/lib/utils";

/** Daily visit counts for the last `days` days (admitted visits only). */
export function dailySeries(visits, days) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = isoDate(-i);
    const d = new Date(date + "T12:00");
    out.push({
      key: date,
      label: days > 10 ? String(d.getDate()) : d.toLocaleDateString("en-GB", { weekday: "short" }),
      tooltip: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }),
      value: visits.filter((v) => v.date === date && v.checkInAt).length,
    });
  }
  return out;
}

export function countBy(list, keyFn, labelFn) {
  const map = new Map();
  for (const item of list) {
    const k = keyFn(item);
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return [...map.entries()].map(([key, value]) => ({ key, label: labelFn(key), value })).sort((a, b) => b.value - a.value);
}
