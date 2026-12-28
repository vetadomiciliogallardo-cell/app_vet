"use client";

import { useMemo } from "react";
import {
  CalendarCheck,
  Clock,
  PawPrint,
  Warning,
  ArrowRight,
} from "@phosphor-icons/react";
import { useData, stockState } from "@/lib/store";
import { todayISO, formatShortDate } from "@/lib/hours";
import { STATUS_LABEL, type AppointmentStatus } from "@/lib/types";

type Tab =
  | "dashboard"
  | "citas"
  | "pacientes"
  | "inventario"
  | "comunas"
  | "servicios"
  | "horarios";

const SPARK = [
  [40, 62, 48, 70, 55, 82, 66],
  [30, 44, 38, 52, 46, 60, 58],
  [50, 48, 62, 58, 70, 66, 78],
  [70, 58, 64, 44, 52, 38, 30],
];

function Sparkline({ bars, tone }: { bars: number[]; tone: string }) {
  return (
    <div className="flex h-10 items-end gap-1">
      {bars.map((h, i) => (
        <span
          key={i}
          style={{ height: `${h}%` }}
          className={`w-1.5 rounded-full ${tone}`}
        />
      ))}
    </div>
  );
}

export default function Dashboard({ onNavigate }: { onNavigate: (t: Tab) => void }) {
  const appointments = useData((s) => s.appointments);
  const patients = useData((s) => s.patients);
  const supplies = useData((s) => s.supplies);

  const today = todayISO();
  const todays = useMemo(
    () => appointments.filter((a) => a.date === today),
    [appointments, today]
  );
  const upcoming = useMemo(
    () =>
      appointments
        .filter((a) => a.date >= today && a.status !== "cancelada")
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [appointments, today]
  );
  const lowStock = useMemo(
    () => supplies.filter((s) => stockState(s) !== "ok"),
    [supplies]
  );

  const stats = [
    {
      label: "Citas totales",
      value: appointments.length,
      hint: `${appointments.filter((a) => a.status === "pendiente").length} pendientes`,
      Icon: CalendarCheck,
      tone: "bg-brand text-white",
      bars: SPARK[0],
      barTone: "bg-brand/70",
    },
    {
      label: "Citas de hoy",
      value: todays.length,
      hint: `${todays.filter((a) => a.status === "confirmada").length} confirmadas`,
      Icon: Clock,
      tone: "bg-support text-brand",
      bars: SPARK[1],
      barTone: "bg-brand/50",
    },
    {
      label: "Pacientes registrados",
      value: patients.length,
      hint: `${patients.filter((p) => p.species === "perro").length} perros · ${patients.filter((p) => p.species === "gato").length} gatos`,
      Icon: PawPrint,
      tone: "bg-support text-brand",
      bars: SPARK[2],
      barTone: "bg-brand/50",
    },
    {
      label: "Insumos con stock bajo",
      value: lowStock.length,
      hint: `${supplies.filter((s) => stockState(s) === "agotado").length} agotados`,
      Icon: Warning,
      tone: "bg-coral/15 text-[#A83A1E]",
      bars: SPARK[3],
      barTone: "bg-coral",
    },
  ];

  const statusTone: Record<AppointmentStatus, string> = {
    pendiente: "bg-amber-100 text-amber-800",
    confirmada: "bg-support text-brand",
    realizada: "bg-brand text-white",
    cancelada: "bg-coral/15 text-[#A83A1E]",
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, Icon, tone, bars, barTone }) => (
          <div
            key={label}
            className="flex flex-col justify-between gap-4 rounded-[24px] bg-white p-5 shadow-[0_18px_40px_-32px_rgba(14,90,85,0.7)] ring-1 ring-support"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-sage">
                  {label}
                </p>
                <p className="mt-2 font-display text-[38px] font-bold leading-none tabular-nums text-ink">
                  {value}
                </p>
              </div>
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${tone}`}>
                <Icon size={22} weight="duotone" />
              </span>
            </div>
            <div className="flex items-end justify-between gap-3">
              <p className="text-[14px] text-sage">{hint}</p>
              <Sparkline bars={bars} tone={barTone} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[24px] bg-white p-5 ring-1 ring-support">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-[20px] font-bold tracking-tight text-ink">
              Agenda de hoy y próximas citas
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("citas")}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand hover:underline"
            >
              Ver todas <ArrowRight size={15} weight="bold" />
            </button>
          </div>

          {upcoming.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-mint p-5 text-[15px] text-sage">
              No hay citas agendadas para hoy ni próximas fechas.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col">
              {upcoming.map((a, i) => (
                <li
                  key={a.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 ${
                    i % 2 === 1 ? "bg-mint" : "bg-white"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-display text-[16px] font-semibold text-ink">
                      {a.pet}{" "}
                      <span className="font-sans text-[14px] font-normal text-sage">
                        · {a.owner}
                      </span>
                    </p>
                    <p className="text-[14px] text-sage">{a.service}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-mint px-2.5 py-1 text-[13px] font-medium text-sage ring-1 ring-support">
                      {a.date === today ? "Hoy" : formatShortDate(a.date)}
                    </span>
                    <span className="text-[14px] font-semibold tabular-nums text-brand">
                      {a.time}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[13px] font-semibold ${statusTone[a.status]}`}
                    >
                      {STATUS_LABEL[a.status]}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[24px] bg-white p-5 ring-1 ring-support">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-[20px] font-bold tracking-tight text-ink">
              Alertas de inventario
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("inventario")}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand hover:underline"
            >
              Revisar <ArrowRight size={15} weight="bold" />
            </button>
          </div>

          {lowStock.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-mint p-5 text-[15px] text-sage">
              Todo el inventario está por encima del stock mínimo.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {lowStock.map((s) => {
                const state = stockState(s);
                return (
                  <li
                    key={s.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${
                      state === "agotado"
                        ? "bg-coral/12 ring-1 ring-coral/30"
                        : "bg-amber-50 ring-1 ring-amber-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-ink">
                        {s.name}
                      </p>
                      <p className="text-[13px] text-sage">
                        mínimo {s.minStock} {s.unit}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[13px] font-semibold tabular-nums ${
                        state === "agotado"
                          ? "bg-coral text-white"
                          : "bg-amber-200 text-amber-900"
                      }`}
                    >
                      {s.stock} {s.unit}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-5 text-[13px] text-sage">
            Última actualización: {formatShortDate(today)}
          </p>
        </section>
      </div>
    </div>
  );
}