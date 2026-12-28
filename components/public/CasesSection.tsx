import { MapPin, CalendarBlank } from "@phosphor-icons/react/dist/ssr";
import { CASES } from "@/lib/seed";
import { formatDate } from "@/lib/dates";

export default function CasesSection() {
  return (
    <section id="trabajos" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Trabajos realizados
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Casos atendidos en casa
            </h2>
            <p className="mt-4 text-base leading-relaxed text-sage">
              Algunos ejemplos de visitas domiciliarias realizadas en distintas
              comunas de Santiago. Los casos son ilustrativos y no incluyen
              datos identificables de los tutores.
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-border bg-mint px-4 py-2 text-sm font-semibold text-brand">
            {CASES.length} casos de ejemplo
          </span>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CASES.map((c) => (
            <article
              key={c.id}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div
                className={`flex h-28 items-center justify-center ${c.tone}`}
                aria-hidden="true"
              >
                <span className="text-5xl">{c.emoji}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="w-fit rounded-md bg-support px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-brand">
                  {c.kind}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink">
                  {c.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-sage">
                  {c.description}
                </p>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3 text-xs text-sage">
                  <span className="flex items-center gap-1.5 font-medium">
                    <MapPin className="size-3.5" weight="fill" />
                    {c.comuna}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarBlank className="size-3.5" weight="duotone" />
                    {formatDate(c.date)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
