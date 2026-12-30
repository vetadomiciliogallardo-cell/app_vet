"use client";

import { useEffect, useState } from "react";
import { WhatsappLogo, ArrowRight, MapPin, Clock, ShieldCheck } from "@phosphor-icons/react";
import { useStore } from "@/lib/store";
import { waLink, clp } from "@/lib/dates";

export default function Hero() {
  const hydrate = useStore((s) => s.hydrate);
  const whatsapp = useStore((s) => s.settings.contact.whatsapp);
  const services = useStore((s) => s.settings.services);
  const comunas = useStore((s) => s.settings.comunas);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    hydrate();
    setMounted(true);
  }, [hydrate]);

  const prices = services
    .map((s) => Number(s.price))
    .filter((p) => Number.isFinite(p) && p > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;
  const comunasCount = comunas.length;

  return (
    <section id="inicio" className="relative overflow-hidden bg-mint">
      <div
        className="pointer-events-none absolute -right-32 -top-40 size-[520px] rounded-full bg-support/70 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:px-8 lg:pb-20 lg:pt-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white px-3 py-1.5 text-xs font-semibold tracking-wide text-brand">
            <MapPin className="size-3.5" weight="fill" />
            Atención en Santiago, Chile
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Atención veterinaria, cuidados y paseos{" "}
            <span className="block text-brand">programados a domicilio en Santiago</span>
          </h1>

          <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-sage sm:text-lg">
            Consulta general, vacunación, curaciones y toma de muestras en la
            comodidad de tu casa. Menos estrés para tu mascota, sin traslados ni
            salas de espera.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href="#agendar"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-brand-soft hover:shadow-md"
            >
              Agendar hora
              <ArrowRight className="size-4" weight="bold" />
            </a>
            <a
              href={waLink(
                whatsapp,
                "Hola Dra. Claudia Gallardo, quisiera consultar por una atención veterinaria a domicilio."
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand/25 bg-white px-6 py-3.5 text-base font-semibold text-brand transition-colors hover:border-brand hover:bg-cream"
            >
              <WhatsappLogo className="size-5" weight="fill" />
              WhatsApp
            </a>
          </div>

          <dl className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <a
              href="#horarios"
              className="block rounded-xl border border-border bg-white/70 p-3.5 transition-colors hover:border-brand hover:bg-mint/40"
            >
              <dt className="flex items-center gap-1.5 text-xs font-medium text-sage">
                <Clock className="size-3.5" weight="duotone" />
                Visitas
              </dt>
              <dd className="mt-1 font-display text-lg font-bold text-ink">
                {mounted ? "Lunes a Sábados" : "Lunes a Sábados "}
              </dd>
            </a>
            <a
              href="#cobertura"
              className="block rounded-2xl border border-support bg-white p-4 transition-colors hover:border-brand hover:bg-mint/40"
            >
              <p className="text-xs font-medium text-sage">Comunas</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">
                {mounted
                  ? `Disponibilidad en ${comunasCount} ${
                      comunasCount === 1 ? "comuna" : "comunas"
                    }`
                  : "—"}
              </p>
            </a>
            <div className="col-span-2 rounded-xl border border-border bg-white/70 p-3.5 sm:col-span-1">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-sage">
                <ShieldCheck className="size-3.5" weight="duotone" />
                Desde
              </dt>
              <dd className="mt-1 font-display text-lg font-bold text-ink">
                {mounted && minPrice !== null ? clp(minPrice) : "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-xl shadow-brand/10">
            <img
              src="/images/hero-vet-domicilio.jpg"
              alt="Médica veterinaria examinando a un perro en su casa"
              className="h-[300px] w-full object-cover sm:h-[380px] lg:h-[440px]"
            />
          </div>

          <div className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-border bg-white p-4 shadow-lg sm:left-6 sm:right-auto sm:max-w-[300px]">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Aclaración importante
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-sage">
              Médica Veterinaria <strong className="text-ink">egresada, en espera de título</strong>.
              Los procedimientos que requieren título profesional se derivan a
              un colega con registro.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}