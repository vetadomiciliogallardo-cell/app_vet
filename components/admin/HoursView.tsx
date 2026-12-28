"use client";

import { useState } from "react";
import { CalendarX, Clock, Plus, Trash } from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import { formatDate } from "@/lib/hours";
import type { DayConfig } from "@/lib/types";

export default function HoursView() {
  const settings = useData((s) => s.settings);
  const updateSettings = useData((s) => s.updateSettings);

  const [newDate, setNewDate] = useState("");
  const [newReason, setNewReason] = useState("");

  const updateDay = (weekday: number, patch: Partial<DayConfig>) => {
    const days = settings.days.map((d) =>
      d.weekday === weekday ? { ...d, ...patch } : d
    );
    updateSettings({ days });
  };

  const addBlockedDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate) return;
    if (settings.blockedDates.some((b) => b.date === newDate)) return;
    const blockedDates = [
      ...settings.blockedDates,
      { date: newDate, reason: newReason.trim() || "Sin atención" },
    ].sort((a, b) => a.date.localeCompare(b.date));
    updateSettings({ blockedDates });
    setNewDate("");
    setNewReason("");
  };

  const removeBlockedDate = (date: string) => {
    const blockedDates = settings.blockedDates.filter((b) => b.date !== date);
    updateSettings({ blockedDates });
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr_0.95fr]">
      <section className="rounded-[24px] bg-white p-5 ring-1 ring-support">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-support text-brand">
            <Clock size={20} weight="duotone" />
          </span>
          <div>
            <h2 className="font-display text-[20px] font-bold tracking-tight text-ink">
              Horarios por día
            </h2>
            <p className="text-[13px] text-sage">
              Los cambios se reflejan en el sitio público y en el formulario de reserva.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {settings.days.map((day) => (
            <div
              key={day.weekday}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ring-1 transition-colors ${
                day.enabled
                  ? "bg-mint ring-support"
                  : "bg-white ring-support/60 opacity-70"
              }`}
            >
              <label className="flex min-w-[130px] cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={day.enabled}
                  onChange={(e) =>
                    updateDay(day.weekday, { enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-brand"
                />
                <span className="font-display text-[16px] font-semibold text-ink">
                  {day.label}
                </span>
              </label>

              {day.enabled ? (
                <div className="flex flex-wrap items-center gap-2 text-[14px]">
                  <input
                    type="time"
                    value={day.open}
                    onChange={(e) =>
                      updateDay(day.weekday, { open: e.target.value })
                    }
                    className="rounded-xl border border-support bg-white px-2.5 py-1.5 font-medium text-ink outline-none focus:border-brand"
                  />
                  <span className="text-sage">a</span>
                  <input
                    type="time"
                    value={day.close}
                    onChange={(e) =>
                      updateDay(day.weekday, { close: e.target.value })
                    }
                    className="rounded-xl border border-support bg-white px-2.5 py-1.5 font-medium text-ink outline-none focus:border-brand"
                  />
                  <select
                    value={day.slot}
                    onChange={(e) =>
                      updateDay(day.weekday, {
                        slot: Number(e.target.value) as 30 | 45 | 60,
                      })
                    }
                    className="rounded-xl border border-support bg-white px-2.5 py-1.5 font-medium text-ink outline-none focus:border-brand"
                  >
                    <option value={30}>Bloques 30 min</option>
                    <option value={45}>Bloques 45 min</option>
                    <option value={60}>Bloques 60 min</option>
                  </select>
                </div>
              ) : (
                <span className="text-[14px] font-medium text-sage">
                  Sin atención
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[24px] bg-white p-5 ring-1 ring-support">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-coral/15 text-[#A83A1E]">
            <CalendarX size={20} weight="duotone" />
          </span>
          <div>
            <h2 className="font-display text-[20px] font-bold tracking-tight text-ink">
              Fechas sin atención
            </h2>
            <p className="text-[13px] text-sage">
              Bloquea feriados o vacaciones para que no aparezcan disponibles.
            </p>
          </div>
        </div>

        <form onSubmit={addBlockedDate} className="mt-5 flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              required
              className="rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] text-ink outline-none focus:border-brand"
            />
            <input
              value={newReason}
              onChange={(e) => setNewReason(e.target.value)}
              placeholder="Motivo (ej. Feriado)"
              className="rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] text-ink outline-none focus:border-brand"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-brand-soft"
          >
            <Plus size={16} weight="bold" />
            Bloquear fecha
          </button>
        </form>

        <div className="mt-5 flex flex-col gap-2">
          {settings.blockedDates.length === 0 ? (
            <p className="rounded-2xl bg-mint p-4 text-[14px] text-sage">
              No hay feriados ni vacaciones bloqueadas por ahora.
            </p>
          ) : (
            settings.blockedDates.map((b) => (
              <div
                key={b.date}
                className="flex items-center justify-between gap-3 rounded-2xl bg-mint px-4 py-3 ring-1 ring-support"
              >
                <div>
                  <p className="font-semibold tabular-nums text-ink">
                    {formatDate(b.date)}
                  </p>
                  <p className="text-[13px] text-sage">{b.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeBlockedDate(b.date)}
                  aria-label={`Desbloquear ${b.date}`}
                  className="grid h-8 w-8 place-items-center rounded-full bg-coral/12 text-[#A83A1E] transition-colors hover:bg-coral hover:text-white"
                >
                  <Trash size={15} weight="duotone" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}