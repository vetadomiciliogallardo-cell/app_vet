"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  EnvelopeSimple,
  InstagramLogo,
  FacebookLogo,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { Logo } from "@/components/Logo";
import { useData } from "@/lib/store";

export default function Footer() {
  const hydrate = useData((s) => s.hydrate);
  const settings = useData((s) => s.settings);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <footer id="contacto" className="scroll-mt-20 bg-deep text-mist">
      <div className="mx-auto grid max-w-7xl px-4 sm:px-6 lg:px-8 grid-cols-1 gap-10 px-6 py-16 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Logo tone="white" />
          <p className="mt-5 max-w-[38ch] text-[15px] leading-relaxed text-mist/80">
            Atención veterinaria a domicilio para perros y gatos en la comuna de Santiago y
            alrededores. Medicina preventiva, vacunas, controles, cuidado en casa y paseos programados.
          </p>
          <div className="mt-6 flex items-center gap-3">
            {[
              { Icon: InstagramLogo, label: "Instagram" },
              { Icon: FacebookLogo, label: "Facebook" },
              { Icon: WhatsappLogo, label: "WhatsApp" },
            ].map(({ Icon, label }) => (
              <a
                key={label}
                href="#inicio"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-mist transition-colors hover:bg-coral hover:text-white"
              >
                <Icon size={20} weight="duotone" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-[17px] font-semibold text-white">Contacto</h3>
          <ul className="mt-5 flex flex-col gap-4 text-[15px]">
            <li className="flex gap-3">
              <MapPin size={20} weight="duotone" className="mt-0.5 shrink-0 text-coral" />
              <span>Comuna de Santiago, Región Metropolitana, Chile</span>
            </li>
            <li className="flex gap-3">
              <Phone size={20} weight="duotone" className="mt-0.5 shrink-0 text-coral" />
              <span className="text-mist/80">WhatsApp empresa (próximamente)</span>
            </li>
            <li className="flex gap-3">
              <EnvelopeSimple size={20} weight="duotone" className="mt-0.5 shrink-0 text-coral" />
              <a href="mailto:vetadomiciliogallardo@gmail.com" className="hover:text-white">
                vetadomiciliogallardo@gmail.com
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-[17px] font-semibold text-white">
            Horarios (Chile)
          </h3>
          <ul className="mt-5 flex flex-col gap-2.5 text-[15px]">
            {settings.days.map((d) => (
              <li key={d.weekday} className="flex items-baseline justify-between gap-4">
                <span className="text-mist/80">{d.label}</span>
                {d.enabled ? (
                  <span className="font-medium tabular-nums text-white">
                    {d.open}–{d.close}
                  </span>
                ) : (
                  <span className="text-[14px] text-mist/50">Sin atención</span>
                )}
              </li>
            ))}
          </ul>
          <Link
            href="/admin"
            className="mt-6 inline-block rounded-full bg-white/10 px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/20"
          >
            Panel admin
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl px-4 sm:px-6 lg:px-8 flex-col gap-2 px-6 py-6 text-[14px] text-mist/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Dra. Claudia Gallardo · Vet a Domicilio. Todos los derechos reservados.</p>
          <p>Comuna de Santiago, Chile</p>
        </div>
      </div>
    </footer>
  );
}