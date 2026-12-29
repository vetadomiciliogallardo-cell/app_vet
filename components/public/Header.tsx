"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { List, X, WhatsappLogo, LockKey } from "@phosphor-icons/react";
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
  { href: "/quienes-somos", label: "Quiénes somos" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const hydrate = useStore((s) => s.hydrate);
  const whatsapp = useStore((s) => s.settings.contact.whatsapp);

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
        </nav>

        <div className="flex items-center gap-2">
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
  );
}