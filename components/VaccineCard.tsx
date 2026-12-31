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

  const sorted = [...vaccines].sort((a, b) =>
    (b.appliedDate || b.dueDate).localeCompare(a.appliedDate || a.dueDate)
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="mt-6 break-inside-avoid overflow-hidden rounded-[24px] border border-brand/15 bg-gradient-to-br from-mint/70 via-white to-support/40 p-5 sm:p-6 print:mt-0 print:rounded-2xl print:border-ink/20 print:bg-white print:p-6 print:shadow-none">
      {/* Encabezado exclusivo para el PDF / Impresión */}
      <div className="mb-5 hidden border-b-2 border-brand pb-4 print:flex print:items-center print:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-white print:bg-brand print:text-white">
            <PawPrint size={24} weight="fill" />
          </span>
          <div>
            <p className="font-display text-xl font-bold text-ink">
              Vet a Domicilio
            </p>
            <p className="text-xs text-sage">
              Dra. Claudia Gallardo · Médica Veterinaria · Santiago
            </p>
          </div>
        </div>
        <div className="text-right text-xs text-sage">
          <p className="font-bold uppercase tracking-wider text-brand">
            Carnet Digital de Vacunas
          </p>
          <p className="mt-0.5 tabular-nums">
            Emitido: {new Date().toLocaleDateString("es-CL")}
          </p>
        </div>
      </div>

      {/* Encabezado visible en pantalla */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-support pb-4 print:hidden">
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
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand ring-1 ring-support transition-colors hover:bg-brand hover:text-white"
        >
          <Printer size={16} weight="duotone" />
          Guardar PDF / Imprimir
        </button>
      </div>

      {/* Resumen de datos de la mascota (solo al imprimir, compacto y legible) */}
      <div className="mt-4 hidden grid-cols-4 gap-3 rounded-xl border border-support bg-mint/50 p-3 text-xs print:grid">
        <div>
          <p className="font-semibold uppercase tracking-wide text-sage">
            Mascota
          </p>
          <p className="mt-0.5 text-sm font-bold text-ink">{patient.pet}</p>
        </div>
        <div>
          <p className="font-semibold uppercase tracking-wide text-sage">
            Especie / Raza
          </p>
          <p className="mt-0.5 font-semibold text-ink">
            {SPECIES_LABEL[patient.species]} · {patient.breed || "—"}
          </p>
        </div>
        <div>
          <p className="font-semibold uppercase tracking-wide text-sage">
            Edad / Peso
          </p>
          <p className="mt-0.5 font-semibold tabular-nums text-ink">
            {patient.age || "—"} · {patient.weight || "—"}
          </p>
        </div>
        <div>
          <p className="font-semibold uppercase tracking-wide text-sage">
            Tutor / Dueño
          </p>
          <p className="mt-0.5 font-semibold text-ink">{patient.owner}</p>
        </div>
      </div>

      {/* Listado de vacunas */}
      {sorted.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white/80 p-4 text-center text-sm text-sage ring-1 ring-support">
          Aún no hay vacunas registradas en el carnet digital de {patient.pet}.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-3">
          {sorted.map((v: Milestone) => (
            <div
              key={v.id}
              className={`relative break-inside-avoid overflow-hidden rounded-2xl border p-4 ${
                v.done
                  ? "border-emerald-200 bg-white"
                  : "border-amber-200/80 bg-amber-50/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[15px] font-bold text-ink">{v.title}</p>
                  {v.brand && (
                    <p className="mt-1 text-xs text-sage">
                      Marca: <strong className="text-ink">{v.brand}</strong>
                    </p>
                  )}
                  {v.lot && (
                    <p className="mt-0.5 text-xs tabular-nums text-sage">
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
                      Aplicada:{" "}
                      <strong className="tabular-nums text-ink">
                        {formatDateCL(v.appliedDate || v.dueDate)}
                      </strong>
                    </span>
                    <span className="text-sage">
                      Próx. dosis:{" "}
                      <strong className="tabular-nums text-ink">
                        {formatDateCL(v.dueDate)}
                      </strong>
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
      )}

      {/* Apartado de Firma y Timbre de la Doctora */}
      <div className="mt-6 break-inside-avoid border-t border-support pt-5 print:mt-10 print:pt-6">
        <div className="flex flex-col items-end justify-between gap-4 sm:flex-row">
          <p className="max-w-[42ch] text-[11px] leading-relaxed text-sage">
            Este carnet digital registra las vacunas informadas por Vet a
            Domicilio. Para viajes o trámites oficiales, puede complementarse
            con la firma y timbre físico o digital de la profesional.
          </p>

          <div className="flex w-56 shrink-0 flex-col items-center text-center">
            {/* Espacio reservado para futura imagen de firma o timbre */}
            <div className="flex h-16 w-full items-center justify-center rounded-xl border border-dashed border-support bg-white/60 text-[11px] text-sage/70 print:border-sage/40">
              Firma / Timbre profesional
            </div>
            <div className="mt-2 w-full border-t border-ink/40 pt-1.5">
              <p className="text-xs font-bold text-ink">
                Dra. Claudia Gallardo
              </p>
              <p className="text-[11px] text-sage">Médica Veterinaria</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}