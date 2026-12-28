"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { clp } from "@/lib/dates";

export default function CoverageSection() {
  const hydrate = useStore((s) => s.hydrate);
  const comunas = useStore((s) => s.settings.comunas);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <section id="cobertura" className="scroll-mt-20 bg-deep py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mist">
            Cobertura
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Comunas donde visitamos
          </h2>
          <p className="mt-4 text-base leading-relaxed text-mist/85">
            El recargo por traslado se suma al valor del servicio y aparece
            detallado en el resumen de tu reserva. Si tu comuna no está en la
            lista, escríbenos por WhatsApp para evaluar el traslado.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-white/15 bg-white/5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-xs uppercase tracking-wider text-mist/80">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Comuna</th>
                <th className="px-5 py-3.5 font-semibold">Cobertura</th>
                <th className="px-5 py-3.5 text-right font-semibold">
                  Recargo traslado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {comunas.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-white/5">
                  <td className="px-5 py-3.5 font-medium text-white">{c.name}</td>
                  <td className="px-5 py-3.5 text-mist/80">
                    {c.fee === 0 ? "Base" : "Extendida"}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-white">
                    {c.fee === 0 ? "$0 (Sin recargo)" : `+${clp(c.fee)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}