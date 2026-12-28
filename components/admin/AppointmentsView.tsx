"use client";

import { useMemo, useState } from "react";
import { Trash } from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import { formatDate } from "@/lib/hours";
import {
  STATUS_LABEL,
  SPECIES_LABEL,
  type AppointmentStatus,
} from "@/lib/types";

const STATUSES: AppointmentStatus[] = [
  "pendiente",
  "confirmada",
  "realizada",
  "cancelada",
];

const TONE: Record<AppointmentStatus, string> = {
  pendiente: "bg-amber-100 text-amber-800",
  confirmada: "bg-support text-brand",
  realizada: "bg-brand text-white",
  cancelada: "bg-coral/15 text-[#A83A1E]",
};

export default function AppointmentsView({ query }: { query: string }) {
  const appointments = useData((s) => s.appointments);
  const setStatus = useData((s) => s.setAppointmentStatus);
  const remove = useData((s) => s.removeAppointment);
  const [filter, setFilter] = useState<"todas" | AppointmentStatus>("todas");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...appointments]
      .filter((a) => (filter === "todas" ? true : a.status === filter))
      .filter((a) =>
        q
          ? [a.owner, a.pet, a.service, a.code, a.phone]
              .join(" ")
              .toLowerCase()
              .includes(q)
          : true
      )
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [appointments, filter, query]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {(["todas", ...STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${
              filter === s
                ? "bg-brand text-white"
                : "bg-white text-sage ring-1 ring-support hover:text-brand"
            }`}
          >
            {s === "todas" ? "Todas" : STATUS_LABEL[s]}
          </button>
        ))}
        <span className="ml-auto text-[14px] text-sage">
          {rows.length} {rows.length === 1 ? "cita" : "citas"}
        </span>
      </div>

      <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-support">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-support text-[12px] uppercase tracking-[0.12em] text-sage">
                <th className="px-5 py-3.5 font-semibold">Código</th>
                <th className="px-5 py-3.5 font-semibold">Dueño</th>
                <th className="px-5 py-3.5 font-semibold">Mascota</th>
                <th className="px-5 py-3.5 font-semibold">Servicio</th>
                <th className="px-5 py-3.5 font-semibold">Fecha</th>
                <th className="px-5 py-3.5 font-semibold">Hora</th>
                <th className="px-5 py-3.5 font-semibold">Estado</th>
                <th className="px-5 py-3.5 text-right font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a, i) => (
                <tr
                  key={a.id}
                  className={`border-b border-support/60 last:border-0 ${
                    i % 2 === 1 ? "bg-mint" : "bg-white"
                  }`}
                >
                  <td className="px-5 py-3.5 font-semibold tabular-nums text-brand">
                    {a.code}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-ink">{a.owner}</p>
                    <p className="text-[13px] tabular-nums text-sage">{a.phone}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-ink">{a.pet}</p>
                    <p className="text-[13px] text-sage">
                      {SPECIES_LABEL[a.species]}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-sage">{a.service}</td>
                  <td className="px-5 py-3.5 tabular-nums text-sage">
                    {formatDate(a.date)}
                  </td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums text-ink">
                    {a.time}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[13px] font-semibold ${TONE[a.status]}`}
                      >
                        {STATUS_LABEL[a.status]}
                      </span>
                      <select
                        aria-label={`Cambiar estado de la cita ${a.code}`}
                        value={a.status}
                        onChange={(e) =>
                          setStatus(a.id, e.target.value as AppointmentStatus)
                        }
                        className="rounded-full border border-support bg-white px-2.5 py-1 text-[13px] font-medium text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABEL[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => remove(a.id)}
                      aria-label={`Eliminar cita ${a.code}`}
                      className="inline-grid h-9 w-9 place-items-center rounded-full bg-coral/12 text-[#A83A1E] transition-colors hover:bg-coral hover:text-white"
                    >
                      <Trash size={17} weight="duotone" />
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sage">
                    No hay citas que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
