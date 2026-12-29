export interface DayHours {
  label: string;
  days: string;
  open: string;
  close: string;
  /** 0 = domingo … 6 = sábado */
  weekdays: number[];
}

export const HOURS: DayHours[] = [
  {
    label: "Lunes a viernes",
    days: "Lun – Vie",
    open: "08:00",
    close: "19:00",
    weekdays: [1, 2, 3, 4, 5],
  },
  {
    label: "Sábados",
    days: "Sáb",
    open: "09:00",
    close: "14:00",
    weekdays: [6],
  },
  {
    label: "Domingos y feriados",
    days: "Dom / Fer",
    open: "10:00",
    close: "13:00",
    weekdays: [0],
  },
];

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Obtiene día de la semana (0-6) y minutos del día en zona horaria de Chile (America/Santiago). */
function getChileNow(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const wd = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0") % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");

  return { day: weekdayMap[wd] ?? now.getDay(), minutes: hour * 60 + minute };
}

export interface OpenState {
  open: boolean;
  label: string;
  detail: string;
  todayIndex: number;
}

export function getOpenState(now: Date): OpenState {
  const { day, minutes } = getChileNow(now);
  const todayIndex = HOURS.findIndex((h) => h.weekdays.includes(day));
  const today = HOURS[todayIndex];

  if (today) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (minutes >= open && minutes < close) {
      return {
        open: true,
        label: "Abierto ahora",
        detail: `cierra ${today.close} (hora Chile)`,
        todayIndex,
      };
    }
    if (minutes < open) {
      return {
        open: false,
        label: "Cerrado ahora",
        detail: `abre ${today.open} (hora Chile)`,
        todayIndex,
      };
    }
    return {
      open: false,
      label: "Cerrado ahora",
      detail: `abre mañana ${HOURS[(todayIndex + 1) % HOURS.length].open} (hora Chile)`,
      todayIndex,
    };
  }

  return { open: false, label: "Cerrado ahora", detail: "abre pronto", todayIndex: -1 };
}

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

const MONTHS = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

export function formatDate(iso: string) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatShortDate(iso: string) {
  if (!iso) return "—";
  const [, m, d] = iso.split("-").map(Number);
  if (!m || !d) return iso;
  return `${d} ${MONTHS[m - 1]}`;
}
export function isSlotBlocked(
  slot: string,
  durationHours: number,
  existing: { time: string; durationHours?: number; additionalPets?: unknown[]; status: string }[]
) {
  const start = toMinutes(slot);
  const end = start + durationHours * 60;

  return existing.some((a) => {
    if (a.status === "cancelada") return false;
    const aDuration =
      a.durationHours ??
      (1 + (a.additionalPets?.length ?? 0) + 1); // 1 h por mascota + 1 h traslado
    const aStart = toMinutes(a.time);
    const aEnd = aStart + aDuration * 60;
    return start < aEnd && end > aStart;
  });
}