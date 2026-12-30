"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  List,
  X,
  WhatsappLogo,
  LockKey,
  GraduationCap,
  Stethoscope,
  Newspaper,
  CalendarBlank,
  PawPrint,
} from "@phosphor-icons/react";
import Logo from "@/components/Logo";
import { useStore } from "@/lib/store";
import { waLink } from "@/lib/dates";

const LINKS = [
  { href: "/#inicio", label: "Inicio" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/#horarios", label: "Horarios" },
  { href: "/#cobertura", label: "Cobertura" },
  { href: "/#agendar", label: "Agendar" },
  { href: "/#contacto", label: "Contacto" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const hydrate = useStore((s) => s.hydrate);
  const whatsapp = useStore((s) => s.settings.contact.whatsapp);
  const noticias = useStore((s) => s.settings.news) ?? [];

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all ${
          scrolled
            ? "border-b border-border bg-mint/90 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/#inicio" aria-label="Ir al inicio">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-sage transition-colors hover:bg-support hover:text-brand"
              >
                {l.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-sage transition-colors hover:bg-support hover:text-brand"
            >
              Quiénes somos
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/mi-mascota"
              className="hidden items-center gap-1.5 rounded-lg border border-brand/30 bg-white px-3 py-2 text-sm font-semibold text-brand transition-colors hover:border-brand hover:bg-support sm:flex"
            >
              <PawPrint className="size-4" weight="duotone" />
              Mi mascota
            </Link>
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-sage transition-colors hover:border-brand hover:text-brand sm:flex"
            >
              <LockKey className="size-4" weight="duotone" />
              Panel
            </Link>
            <a
              href={waLink(
                whatsapp,
                "Hola Dra. Claudia Gallardo, quisiera consultar por atención a domicilio."
              )}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-soft sm:flex"
            >
              <WhatsappLogo className="size-4" weight="fill" />
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Abrir menú"
              className="grid size-10 place-items-center rounded-lg border border-border text-brand lg:hidden"
            >
              {open ? <X className="size-5" /> : <List className="size-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-border bg-mint px-4 pb-4 pt-2 lg:hidden">
            <nav className="grid gap-1">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-support"
                >
                  {l.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setAboutOpen(true);
                }}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-support"
              >
                Quiénes somos
              </button>
              <Link
                href="/mi-mascota"
                onClick={() => setOpen(false)}
                className="mt-1 flex items-center gap-2 rounded-lg border border-brand/30 bg-white px-3 py-2.5 text-sm font-semibold text-brand"
              >
                <PawPrint className="size-4" weight="duotone" />
                Mi mascota (ver ficha)
              </Link>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="mt-1 flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm font-medium text-sage"
              >
                <LockKey className="size-4" weight="duotone" />
                Panel de administración
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Ventana emergente Quiénes somos */}
      {aboutOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
          onClick={() => setAboutOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] bg-mint p-6 shadow-2xl ring-1 ring-support sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Quiénes somos
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                  Dra. Claudia Gallardo
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label="Cerrar"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-sage ring-1 ring-support hover:text-ink"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-sage">
              Aquí puedes presentar brevemente quién es la Dra. Claudia Gallardo,
              su vocación por el bienestar animal y el enfoque cercano de las
              visitas veterinarias, cuidados y paseos programados a domicilio en
              Santiago.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] bg-white p-5 ring-1 ring-support">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-support text-brand">
                  <GraduationCap size={22} weight="duotone" />
                </div>
                <h3 className="mt-3 font-display text-[17px] font-bold text-ink">
                  Formación académica
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-sage">
                  Médica Veterinaria{" "}
                  <strong className="text-ink">
                    egresada, en espera de título
                  </strong>
                  . Indica aquí la universidad donde estudió, año de egreso o
                  cursos realizados.
                </p>
              </div>

              <div className="rounded-[22px] bg-white p-5 ring-1 ring-support">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-support text-brand">
                  <Stethoscope size={22} weight="duotone" />
                </div>
                <h3 className="mt-3 font-display text-[17px] font-bold text-ink">
                  Experiencia en terreno
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-sage">
                  Detalla aquí sus prácticas, operativos veterinarios,
                  participación en fundaciones o trabajo directo con familias.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center gap-2.5">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
                  <Newspaper size={18} weight="duotone" />
                </div>
                <h3 className="font-display text-[18px] font-bold text-ink">
                  Portafolio y experiencia universitaria.
                </h3>
              </div>

              {noticias.length === 0 ? (
                <div className="mt-3 rounded-[20px] bg-white p-5 text-center text-[14px] text-sage ring-1 ring-support">
                  Próximamente publicaremos trabajos, operativos y actividades universitarias.
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {noticias.map((n) => (
                    <article
                      key={n.id}
                      className="flex flex-col rounded-[20px] bg-white p-4 ring-1 ring-support"
                    >
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-brand">
                        <CalendarBlank size={14} weight="duotone" />
                        <span>{n.date}</span>
                      </div>
                      <h4 className="mt-2 font-display text-[16px] font-bold text-ink">
                        {n.title}
                      </h4>
                      <p className="mt-1 flex-1 text-[13px] leading-relaxed text-sage">
                        {n.summary}
                      </p>
                      {n.link && (
                        <a
                          href={n.link}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex text-[13px] font-semibold text-brand hover:underline"
                        >
                          Ver publicación →
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}