import { Star, Quotes } from "@phosphor-icons/react/dist/ssr";
import { TESTIMONIALS } from "@/lib/seed";

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function TestimonialsSection() {
  const [featured, ...rest] = TESTIMONIALS;

  return (
    <section id="testimonios" className="scroll-mt-20 bg-cream py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            Testimonios
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Lo que dicen los tutores
          </h2>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
          <figure className="flex h-full flex-col justify-between rounded-2xl bg-brand p-6 text-white sm:p-8">
            <Quotes className="size-9 text-mist/70" weight="fill" />
            <blockquote className="mt-5 font-display text-xl font-semibold leading-snug sm:text-2xl">
              “{featured.quote}”
            </blockquote>
            <figcaption className="mt-7 flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-cream text-sm font-bold text-brand">
                {initials(featured.name)}
              </span>
              <span>
                <span className="block text-sm font-semibold">
                  {featured.name}
                </span>
                <span className="block text-xs text-mist/85">
                  {featured.comuna} · tutora de {featured.pet}
                </span>
              </span>
            </figcaption>
          </figure>

          <div className="grid gap-5">
            {rest.map((t) => (
              <figure
                key={t.name}
                className="flex h-full flex-col rounded-2xl border border-border bg-white p-5 sm:p-6"
              >
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} className="size-4 text-[#d9a13b]" weight="fill" />
                  ))}
                </div>
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-sage">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <span
                    className={`grid size-10 place-items-center rounded-full text-xs font-bold ${t.tone}`}
                  >
                    {t.initials}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">
                      {t.name}
                    </span>
                    <span className="block text-xs text-sage">
                      {t.comuna} · tutor de {t.pet}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
