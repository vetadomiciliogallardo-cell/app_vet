"use client";

import {
  Printer,
  SealCheck,
  Syringe,
  CalendarBlank,
  PawPrint,
} from "@phosphor-icons/react";
import type { Milestone, Patient } from "@/lib/types";
import { SPECIES_LABEL } from "@/lib/types";

function formatDateCL(iso?: string) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export default function VaccineCard({ patient }: { patient: Patient }) {
  const vaccines = (patient.milestones ?? []).filter(
    (m) => m.kind === "vacuna"
  );

  if (vaccines.length === 0) return null;

  const sorted = [...vaccines].sort((a, b) =>
    (b.appliedDate || b.dueDate).localeCompare(a.appliedDate || a.dueDate)
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="mt-6 overflow-hidden rounded-[24px] border border-brand/15 bg-gradient-to-br from-mint/70 via-white to-support/40 p-5 print:border-ink/20 print:bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-support pb-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-white">
            <Syringe size={20} weight="duotone" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              Carnet Digital de Vacunas
            </h3>
            <p className="text-xs text-sage">
              {patient.pet} · {SPECIES_LABEL[patient.species]} · Dueño/a:{" "}
              {patient.owner}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand ring-1 ring-support transition-colors hover:bg-brand hover:text-white print:hidden"
        >
          <Printer size={16} weight="duotone" />
          Guardar PDF / Imprimir
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {sorted.map((v: Milestone) => (
          <div
            key={v.id}
            className={`relative overflow-hidden rounded-2xl border p-4 ${
              v.done
                ? "border-emerald-200 bg-white"
                : "border-amber-200/80 bg-amber-50/40"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">{v.title}</p>
                {v.brand && (
                  <p className="mt-0.5 text-xs text-sage">
                    Marca: <strong className="text-ink">{v.brand}</strong>
                  </p>
                )}
                {v.lot && (
                  <p className="text-xs tabular-nums text-sage">
                    Lote / Serie: <strong className="text-ink">{v.lot}</strong>
                  </p>
                )}
              </div>

              {v.done ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                  <SealCheck size={14} weight="fill" />
                  Aplicada
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                  <CalendarBlank size={14} weight="bold" />
                  Pendiente
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-support/70 pt-3 text-xs">
              {v.done ? (
                <>
                  <span className="text-sage">
                    Aplicada el{" "}
                    <strong className="tabular-nums text-ink">
                      {formatDateCL(v.appliedDate || v.dueDate)}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-support px-2.5 py-0.5 font-semibold text-brand">
                    <PawPrint size={12} weight="fill" />
                    {v.vetName || "Dra. Claudia Gallardo"}
                  </span>
                </>
              ) : (
                <span className="text-amber-800">
                  Fecha sugerida:{" "}
                  <strong className="tabular-nums">
                    {formatDateCL(v.dueDate)}
                  </strong>
                </span>
              )}
            </div>

            {/* Si más adelante subes la foto real del sticker, se muestra aquí */}
            {v.stampUrl && (
              <div className="mt-3 overflow-hidden rounded-xl border border-support bg-mint/40 p-2">
                <img
                  src={v.stampUrl}
                  alt={`Sticker vacuna ${v.title}`}
                  className="mx-auto max-h-24 w-auto object-contain"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}