"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  GraduationCap,
  Stethoscope,
  Newspaper,
  CalendarBlank,
} from "@phosphor-icons/react";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import { useStore } from "@/lib/store";

export default function QuienesSomosPage() {
  const hydrate = useStore((s) => s.hydrate);
  const noticias = useStore((s) => s.settings.news) ?? [];

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="min-h-[100dvh] bg-mint">
      <Header />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-brand ring-1 ring-support transition-colors hover:bg-support/60"
        >
          <ArrowLeft size={16} weight="bold" />
          Volver al inicio
        </Link>

        {/* Presentación */}
        <section className="mt-8 rounded-[32px] bg-white p-8 ring-1 ring-support sm:p-10 lg:p-12">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-brand">
            Quiénes somos
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            Dra. Claudia Gallardo
          </h1>
          <p className="mt-5 max-w-[68ch] text-[16px] leading-relaxed text-sage sm:text-[17px]">
            Aquí puedes presentar brevemente quién es la Dra. Claudia Gallardo, su
            vocación por el bienestar animal y el enfoque cercano de las visitas
            veterinarias, cuidados y paseos programados a domicilio en Santiago.
          </p>
        </section>

        {/* Formación y Experiencia */}
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[28px] bg-white p-7 ring-1 ring-support">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-support text-brand">
              <GraduationCap size={26} weight="duotone" />
            </div>
            <h2 className="mt-5 font-display text-[22px] font-bold text-ink">
              Formación académica
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-sage">
              Médica Veterinaria <strong className="text-ink">egresada, en espera de título</strong>.
              Aquí puedes indicar la universidad donde estudió, año de egreso,
              diplomados, cursos o áreas de interés (como medicina preventiva,
              cuidados paliativos o manejo amigable).
            </p>
          </div>

          <div className="rounded-[28px] bg-white p-7 ring-1 ring-support">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-support text-brand">
              <Stethoscope size={26} weight="duotone" />
            </div>
            <h2 className="mt-5 font-display text-[22px] font-bold text-ink">
              Experiencia en terreno
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-sage">
              Aquí puedes detallar sus prácticas, operativos veterinarios,
              participación en fundaciones o trabajo directo con familias en la
              Región Metropolitana.
            </p>
          </div>
        </section>

        {/* Noticias / Participaciones */}
        <section className="mt-12">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand text-white">
              <Newspaper size={22} weight="duotone" />
            </div>
            <div>
              <h2 className="font-display text-[26px] font-bold tracking-tight text-ink">
                Noticias y participaciones
              </h2>
              <p className="text-[14px] text-sage">
                Actividades, operativos y menciones en las que ha participado.
              </p>
            </div>
          </div>

          {noticias.length === 0 ? (
            <div className="mt-6 rounded-[24px] bg-white p-8 text-center text-[15px] text-sage ring-1 ring-support">
              Próximamente publicaremos novedades y actividades en terreno.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {noticias.map((n) => (
                <article
                  key={n.id}
                  className="flex flex-col rounded-[24px] bg-white p-6 ring-1 ring-support"
                >
                  <div className="flex items-center gap-2 text-[13px] font-medium text-brand">
                    <CalendarBlank size={16} weight="duotone" />
                    <span>{n.date}</span>
                  </div>
                  <h3 className="mt-3 font-display text-[20px] font-bold text-ink">
                    {n.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-sage">
                    {n.summary}
                  </p>
                  {n.link && (
                    <a
                      href={n.link}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex text-[14px] font-semibold text-brand hover:underline"
                    >
                      Ver publicación →
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}