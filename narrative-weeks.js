const DAY = 86400000;

export function beijingDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit'}).format(now);
}
export function shiftDate(date, days) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}
export function weekStart(date) {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return shiftDate(date, -((weekday + 6) % 7));
}
export function weekLabel(start) { return `${start} — ${shiftDate(start, 6)}`; }
export function splitRecentWeeks(records, today = beijingDate()) {
  const thisWeek = weekStart(today), lastWeek = shiftDate(thisWeek, -7);
  const eligible = records.filter(r => r.date >= lastWeek && r.date <= today).sort((a,b)=>b.date.localeCompare(a.date));
  return {thisWeek, lastWeek, current:eligible.filter(r=>r.date>=thisWeek), previous:eligible.filter(r=>r.date<thisWeek)};
}
export function groupWeeks(records) {
  const groups = new Map();
  for (const record of [...records].sort((a,b)=>b.date.localeCompare(a.date))) {
    const start=weekStart(record.date);
    if (!groups.has(start)) groups.set(start, []);
    groups.get(start).push(record);
  }
  return [...groups].map(([start,items])=>({start,items}));
}
