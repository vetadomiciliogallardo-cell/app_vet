"use client";

import { useEffect } from "react";
import { Info } from "@phosphor-icons/react";
import ServiceIcon from "@/components/ServiceIcon";
import { useStore } from "@/lib/store";
import { clp } from "@/lib/dates";

export default function ServicesSection() {
  const hydrate = useStore((s) => s.hydrate);
  const services = useStore((s) => s.settings.services);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <section id="servicios" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            Servicios
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Atención a domicilio, con precios claros
          </h2>
          <p className="mt-4 text-base leading-relaxed text-sage">
            Todos los valores están en pesos chilenos e incluyen el traslado
            dentro de las comunas sin recargo. El valor de procedimientos,
            exámenes y productos se informa siempre antes de realizarlos.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <article
              key={s.id}
              className="flex h-full flex-col rounded-2xl border border-border bg-mint p-5 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-brand text-cream">
                  <ServiceIcon name={s.icon} className="size-6" />
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 font-display text-base font-bold text-brand">
                  {clp(s.price)}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold leading-snug text-ink">
                {s.name}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-sage">
                {s.description}
              </p>
              {s.note && (
                <p className="mt-3 inline-flex items-start gap-1.5 rounded-lg bg-cream px-2.5 py-2 text-xs font-medium text-[#7a5a1e]">
                  <Info className="mt-0.5 size-3.5 shrink-0" weight="fill" />
                  {s.note}
                </p>
              )}
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-brand/15 bg-cream p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[70ch] text-sm leading-relaxed text-[#5c4a22]">
            <strong className="text-ink">Recargo por comuna:</strong> algunas
            comunas tienen un recargo adicional por traslado, que se suma al
            valor del servicio y se muestra antes de confirmar tu reserva.
          </p>
          <a
            href="#cobertura"
            className="shrink-0 rounded-xl border border-brand/25 bg-white px-4 py-2.5 text-sm font-semibold text-brand transition-colors hover:border-brand"
          >
            Ver cobertura
          </a>
        </div>
      </div>
    </section>
  );
}
