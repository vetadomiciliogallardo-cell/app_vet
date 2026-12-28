import type { Appointment, DayConfig, Settings } from "./types";
import { fromMinutes, toMinutes, weekdayOf } from "./dates";

export interface SlotInfo {
  time: string;
  taken: boolean;
}

/** Genera los horarios de un día según la configuración del panel. */
export function slotsForDate(
  iso: string,
  settings: Settings,
  appointments: Appointment[]
): { slots: SlotInfo[]; reason?: string } {
  const weekday = weekdayOf(iso);
  const day: DayConfig | undefined = settings.days.find(
    (d) => d.weekday === weekday
  );
  if (!day || !day.enabled) {
    return { slots: [], reason: "Sin atención este día" };
  }
  const blocked = settings.blockedDates.find((b) => b.date === iso);
  if (blocked) {
    return {
      slots: [],
      reason: blocked.reason ? `Bloqueado: ${blocked.reason}` : "Fecha bloqueada",
    };
  }
  const start = toMinutes(day.open);
  const end = toMinutes(day.close);
  const step = day.slot;
  const taken = new Set(
    appointments
      .filter((a) => a.date === iso && a.status !== "cancelada")
      .map((a) => a.time)
  );
  const slots: SlotInfo[] = [];
  for (let t = start; t + step <= end; t += step) {
    const time = fromMinutes(t);
    slots.push({ time, taken: taken.has(time) });
  }
  return { slots };
}

/** Próximos N días con su disponibilidad, para el selector de fecha. */
export function upcomingDays(
  settings: Settings,
  appointments: Appointment[],
  count = 14
) {
  const out: { iso: string; slots: SlotInfo[]; reason?: string }[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const iso = `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
    const { slots, reason } = slotsForDate(iso, settings, appointments);
    out.push({ iso, slots, reason });
  }
  return out;
}

export function daySummary(day: DayConfig) {
  if (!day.enabled) return "Sin atención";
  return `${day.open} – ${day.close} · cada ${day.slot} min`;
}
