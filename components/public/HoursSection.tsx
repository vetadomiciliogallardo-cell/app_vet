"use client";

import { useEffect, useState } from "react";
import { Clock, CalendarX, PhoneCall } from "@phosphor-icons/react";
import { useStore } from "@/lib/store";
import { formatDate, prettyTime, todayISO, weekdayOf } from "@/lib/dates";

export default function HoursSection() {
  const hydrate = useStore((s) => s.hydrate);
  const days = useStore((s) => s.settings.days);
  const blocked = useStore((s) => s.settings.blockedDates);
  const whatsapp = useStore((s) => s.settings.contact.whatsapp);
  const [today, setToday] = useState("");

  useEffect(() => {
    hydrate();
    setToday(todayISO());
  }, [hydrate]);

  const ordered = [...days].sort((a, b) => {
    const rank = (w: number) => (w === 0 ? 7 : w);
    return rank(a.weekday) - rank(b.weekday);
  });
  const todayWeekday = today ? weekdayOf(today) : -1;
  const upcomingBlocked = [...blocked]
    .filter((b) => b.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <section id="horarios" className="scroll-mt-20 bg-mint py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:gap-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Horarios
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Horarios de atención
            </h2>
            <p className="mt-4 max-w-[55ch] text-base leading-relaxed text-sage">
              Cada visita se agenda en bloques de tiempo, para llegar sin apuro
              y dedicarle el tiempo que tu mascota necesita.
            </p>

            <ul className="mt-7 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white">
              {ordered.map((d) => {
                const isToday = d.weekday === todayWeekday;
                return (
                  <li
                    key={d.weekday}
                    className={`flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5 ${
                      isToday ? "bg-support/60" : ""
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`size-2 rounded-full ${
                          d.enabled ? "bg-brand" : "bg-border"
                        }`}
                      />
                      <span className="text-sm font-semibold text-ink">
                        {d.label}
                      </span>
                      {isToday && (
                        <span className="rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                          Hoy
                        </span>
                      )}
                    </span>
                    {d.enabled ? (
                      <span className="text-right text-sm text-sage">
                        <span className="font-semibold text-ink">
                          {prettyTime(d.open)} – {prettyTime(d.close)}
                        </span>
                        <span className="block text-xs text-sage/80">
                          bloques de {d.slot} min
                        </span>
                      </span>
                    ) : (
                      <span className="text-sm font-medium text-sage/70">
                        Sin atención
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-[#e8c9a0] bg-cream p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <PhoneCall className="size-5 text-[#a86a1c]" weight="fill" />
                <h3 className="font-display text-lg font-bold text-ink">
                  Urgencias
                </h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5c4a22]">
                No contamos con atención de urgencias 24 horas. Ante una
                urgencia real <strong className="text-ink">"dificultad para respirar, convulsiones, golpe de
                calor, sangrado activo o intoxicación"</strong> acude de inmediato a una
                clínica con urgencias.
              </p>
              <a
                href={`https://wa.me/56${whatsapp.replace(/\D/g, "").slice(-9)}?text=${encodeURIComponent(
                  "Hola, tengo una urgencia con mi mascota y necesito orientación."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-soft"
              >
                <PhoneCall className="size-4" weight="fill" />
                Escribir por WhatsApp
              </a>
            </div>

            <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <CalendarX className="size-5 text-brand" weight="duotone" />
                <h3 className="font-display text-lg font-bold text-ink">
                  Fechas sin atención
                </h3>
              </div>
              {upcomingBlocked.length === 0 ? (
                <p className="mt-2.5 text-sm leading-relaxed text-sage">
                  No hay feriados ni vacaciones bloqueadas por ahora. Los días
                  disponibles se calculan automáticamente al agendar.
                </p>
              ) : (
                <ul className="mt-3 grid gap-2">
                  {upcomingBlocked.map((b) => (
                    <li
                      key={b.date}
                      className="flex items-center justify-between gap-3 rounded-xl bg-mint px-3.5 py-2.5"
                    >
                      <span className="text-sm font-semibold text-ink">
                        {formatDate(b.date)}
                      </span>
                      <span className="text-xs text-sage">
                        {b.reason || "Sin atención"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-sage">
                <Clock className="mt-0.5 size-3.5 shrink-0" weight="duotone" />
                Los horarios se actualizan en línea con la agenda real: si un
                bloque ya está reservado, no aparece disponible.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
