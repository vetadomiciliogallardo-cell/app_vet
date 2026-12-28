export function todayISO(now: Date = new Date()) {
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, "0");
  const d = `${now.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftISO(days: number, now: Date = new Date()) {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  return todayISO(d);
}

export function parseISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function weekdayOf(iso: string) {
  return parseISO(iso).getDay();
}

const MONTHS_SHORT = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

const MONTHS_LONG = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const DAYS_SHORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

export function formatDate(iso: string) {
  if (!iso) return "—";
  const d = parseISO(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateLong(iso: string) {
  if (!iso) return "—";
  const d = parseISO(iso);
  return `${DAYS_SHORT[d.getDay()]} ${d.getDate()} de ${MONTHS_LONG[d.getMonth()]}`;
}

export function formatDateShort(iso: string) {
  if (!iso) return "—";
  const d = parseISO(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function clp(value: number) {
  return "$" + Math.round(value).toLocaleString("es-CL");
}

export function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function fromMinutes(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${`${h}`.padStart(2, "0")}:${`${m}`.padStart(2, "0")}`;
}

export function prettyTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${`${m}`.padStart(2, "0")} ${suffix}`;
}

export function formatPhone(digits: string) {
  const d = digits.replace(/\D/g, "").slice(-9);
  if (d.length !== 9) return `+56 ${digits}`;
  return `+56 ${d.slice(0, 1)} ${d.slice(1, 5)} ${d.slice(5)}`;
}

export function waLink(digits: string, message: string) {
  const d = digits.replace(/\D/g, "").slice(-9);
  return `https://wa.me/56${d}?text=${encodeURIComponent(message)}`;
}

export function monthKey(iso: string) {
  return iso.slice(0, 7);
}

export function currentMonthKey(now: Date = new Date()) {
  return todayISO(now).slice(0, 7);
}
