"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  PawPrint,
  MagnifyingGlass,
  CalendarBlank,
  CheckCircle,
  Clock,
  WhatsappLogo,
  ArrowLeft,
  ArrowRight,
  Syringe,
  Bug,
  Stethoscope,
  TestTube,
  ClockCounterClockwise,
} from "@phosphor-icons/react";
import { useStore } from "@/lib/store";
import { waLink } from "@/lib/dates";
import VaccineCard from "@/components/VaccineCard";
import {
  MILESTONE_LABEL,
  SPECIES_LABEL,
  type Appointment,
  type MilestoneKind,
  type Patient,
} from "@/lib/types";

function onlyDigits(v: string) {
  return v.replace(/\D/g, "");
}

function normalizeText(v: string) {
  return v.trim().toLowerCase();
}

function phonesMatch(a: string, b: string) {
  const da = onlyDigits(a);
  const db = onlyDigits(b);
  if (!da || !db) return false;
  if (da === db) return true;
  const tailA = da.slice(-8);
  const tailB = db.slice(-8);
  return tailA.length >= 8 && tailA === tailB;
}

function MilestoneIcon({ kind }: { kind: MilestoneKind }) {
  switch (kind) {
    case "vacuna":
      return <Syringe size={16} weight="duotone" className="text-brand" />;
    case "desparasitacion":
      return <Bug size={16} weight="duotone" className="text-brand" />;
    case "examen":
      return <TestTube size={16} weight="duotone" className="text-brand" />;
    case "control":
      return <Stethoscope size={16} weight="duotone" className="text-brand" />;
    default:
      return <CalendarBlank size={16} weight="duotone" className="text-brand" />;
  }
}

function formatDateCL(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

function PetPortalContent() {
  const searchParams = useSearchParams();
  const hydrateStore = useStore((s) => s.hydrate);
  const whatsapp = useStore((s) => s.settings.contact.whatsapp);

  const [mounted, setMounted] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [activePhone, setActivePhone] = useState("");
  const [matchedPets, setMatchedPets] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const fetchPetData = useCallback(async (rawPhone: string) => {
    const clean = rawPhone.trim();
    if (!clean) return;

    setLoading(true);
    setSearchError("");
    setActivePhone(clean);

    try {
      const res = await fetch(
        `/api/mi-mascota?tel=${encodeURIComponent(clean)}`
      );
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setMatchedPets([]);
        setAppointments([]);
        setSearchError(
          data.error || "No se pudo consultar la ficha en este momento."
        );
        return;
      }

      setMatchedPets(data.patients ?? []);
      setAppointments(data.appointments ?? []);
    } catch {
      setMatchedPets([]);
      setAppointments([]);
      setSearchError("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateStore();
    setMounted(true);

    const telParam = searchParams.get("tel");
    if (telParam) {
      setPhoneInput(telParam);
      void fetchPetData(telParam);
    }
  }, [hydrateStore, searchParams, fetchPetData]);

  const getPetHistory = (pet: Patient): Appointment[] => {
    const targetName = normalizeText(pet.pet);
    return appointments
      .filter((a) => {
        if (a.status !== "realizada") return false;
        if (a.phone && !phonesMatch(a.phone, pet.phone)) return false;
        const mainMatch = normalizeText(a.pet) === targetName;
        const extraMatch = (a.additionalPets ?? []).some(
          (ep) => normalizeText(ep.pet) === targetName
        );
        return mainMatch || extraMatch;
      })
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchPetData(phoneInput);
  };

  return (
    <main className="min-h-screen bg-mint pb-20 pt-8 sm:pt-12 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 print:max-w-none print:px-0">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-sage ring-1 ring-support transition-colors hover:text-brand"
          >
            <ArrowLeft size={16} weight="bold" />
            Volver al inicio
          </Link>

          <a
            href={waLink(
              whatsapp,
              "Hola Dra. Claudia, tengo una consulta sobre la ficha de mi mascota."
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand ring-1 ring-support transition-colors hover:bg-cream"
          >
            <WhatsappLogo size={18} weight="fill" />
            WhatsApp
          </a>
        </div>

        <header className="mt-8 rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-support sm:p-8 print:hidden">
          <span className="inline-flex items-center gap-2 rounded-full bg-support px-3 py-1 text-xs font-semibold tracking-wide text-brand">
            <PawPrint size={14} weight="fill" />
            Portal de Dueños
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Seguimiento de tu mascota
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-sage sm:text-base">
            Ingresa el número de teléfono con el que agendaste para ver los datos
            de tu mascota, su peso, su historial de atenciones y sus próximas
            vacunas, desparasitaciones, controles o exámenes.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <MagnifyingGlass
                size={18}
                weight="bold"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sage"
              />
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Ej: +56 9 8765 4321 o 987654321"
                disabled={loading}
                className="w-full rounded-2xl border border-support bg-mint py-3 pl-11 pr-4 text-[15px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-brand-soft disabled:opacity-60"
            >
              {loading ? "Buscando..." : "Buscar ficha"}
              {!loading && <ArrowRight size={16} weight="bold" />}
            </button>
          </form>
        </header>

        {mounted && activePhone && (
          <section className="mt-8 flex flex-col gap-6 print:mt-0 print:gap-0">
            {loading ? (
              <div className="rounded-[24px] bg-white p-8 text-center text-sm text-sage ring-1 ring-support print:hidden">
                Buscando la ficha de tu mascota...
              </div>
            ) : searchError ? (
              <div className="rounded-[24px] bg-white p-8 text-center ring-1 ring-support print:hidden">
                <p className="font-display text-lg font-bold text-ink">
                  {searchError}
                </p>
              </div>
            ) : matchedPets.length === 0 ? (
              <div className="rounded-[24px] bg-white p-8 text-center ring-1 ring-support print:hidden">
                <p className="font-display text-xl font-bold text-ink">
                  No encontramos mascotas con ese número
                </p>
                <p className="mt-2 text-sm text-sage">
                  Verifica que sea el mismo teléfono registrado en la consulta o
                  escríbenos por WhatsApp para actualizar tu ficha.
                </p>
              </div>
            ) : (
              matchedPets.map((p) => {
                const pending = (p.milestones ?? [])
                  .filter((m) => !m.done)
                  .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
                const done = (p.milestones ?? [])
                  .filter((m) => m.done)
                  .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
                const history = getPetHistory(p);

                return (
                  <article
                    key={p.id}
                    className="overflow-hidden rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-support sm:p-8 print:rounded-none print:p-0 print:shadow-none print:ring-0"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-support pb-5 print:hidden">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-2xl font-bold text-ink">
                            {p.pet}
                          </h2>
                          <span className="rounded-full bg-support px-3 py-1 text-xs font-semibold text-brand">
                            {SPECIES_LABEL[p.species]}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-sage">
                          Dueño/a: <strong className="text-ink">{p.owner}</strong>
                        </p>
                      </div>

                      <Link
                        href={`/?owner=${encodeURIComponent(
                          p.owner
                        )}&phone=${encodeURIComponent(
                          p.phone
                        )}&pet=${encodeURIComponent(
                          p.pet
                        )}&species=${encodeURIComponent(
                          p.species
                        )}&breed=${encodeURIComponent(
                          p.breed ?? ""
                        )}&age=${encodeURIComponent(p.age ?? "")}#agendar`}
                        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-soft print:hidden"
                      >
                        Agendar control
                        <ArrowRight size={14} weight="bold" />
                      </Link>
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 print:hidden">
                      <div className="rounded-2xl bg-mint p-3.5">
                        <dt className="text-xs font-medium text-sage">Raza</dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                          {p.breed || "—"}
                        </dd>
                      </div>
                      <div className="rounded-2xl bg-mint p-3.5">
                        <dt className="text-xs font-medium text-sage">Edad</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums text-ink">
                          {p.age || "—"}
                        </dd>
                      </div>
                      <div className="col-span-2 rounded-2xl bg-mint p-3.5 sm:col-span-1">
                        <dt className="text-xs font-medium text-sage">Peso</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums text-ink">
                          {p.weight || "—"}
                        </dd>
                      </div>
                    </dl>

                    {p.notes && (
                      <div className="mt-5 rounded-2xl bg-mint/70 p-4 text-sm text-sage ring-1 ring-support print:hidden">
                        <p className="text-xs font-bold uppercase tracking-wide text-brand">
                          Notas de la mascota
                        </p>
                        <p className="mt-1 whitespace-pre-line text-ink">
                          {p.notes}
                        </p>
                      </div>
                    )}

                    <VaccineCard patient={p} />

                    <div className="mt-6 print:hidden">
                      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand">
                        <Clock size={16} weight="duotone" />
                        Próximas fechas
                      </h3>

                      {pending.length === 0 ? (
                        <p className="mt-2 rounded-2xl bg-mint/70 p-4 text-sm text-sage">
                          No hay vacunas, desparasitaciones ni controles pendientes
                          registrados por ahora.
                        </p>
                      ) : (
                        <ul className="mt-3 flex flex-col gap-2.5">
                          {pending.map((m) => (
                            <li
                              key={m.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-support bg-mint/50 px-4 py-3"
                            >
                              <div className="flex items-center gap-3">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white ring-1 ring-support">
                                  <MilestoneIcon kind={m.kind} />
                                </span>
                                <div>
                                  <p className="text-sm font-semibold text-ink">
                                    {m.title}
                                  </p>
                                  <p className="text-xs text-sage">
                                    {MILESTONE_LABEL[m.kind]}
                                  </p>
                                </div>
                              </div>
                              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold tabular-nums text-brand ring-1 ring-support">
                                {formatDateCL(m.dueDate)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-6 print:hidden">
                      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand">
                        <ClockCounterClockwise size={16} weight="duotone" />
                        Historial de atenciones
                      </h3>

                      {history.length === 0 ? (
                        <p className="mt-2 rounded-2xl bg-mint/70 p-4 text-sm text-sage">
                          Aún no hay atenciones realizadas registradas.
                        </p>
                      ) : (
                        <ul className="mt-3 flex flex-col gap-2.5">
                          {history.map((a) => (
                            <li
                              key={a.id}
                              className="rounded-2xl border border-support bg-mint/40 px-4 py-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-ink">
                                  {a.service}
                                </p>
                                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-semibold tabular-nums text-sage ring-1 ring-support">
                                  {formatDateCL(a.date)} · {a.time}
                                </span>
                              </div>
                              {a.notes && (
                                <p className="mt-1.5 text-sm text-sage">
                                  {a.notes}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {done.length > 0 && (
                      <div className="mt-6 print:hidden">
                        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-sage">
                          <CheckCircle size={16} weight="duotone" />
                          Hitos realizados anteriormente
                        </h3>
                        <ul className="mt-3 flex flex-col gap-2">
                          {done.map((m) => (
                            <li
                              key={m.id}
                              className="flex items-center justify-between gap-3 rounded-xl bg-mint/40 px-4 py-2.5 text-sm text-sage"
                            >
                              <span>
                                {MILESTONE_LABEL[m.kind]}: {m.title}
                              </span>
                              <span className="tabular-nums text-xs">
                                {formatDateCL(m.dueDate)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default function MiMascotaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-mint p-10 text-center text-sage">
          Cargando portal...
        </div>
      }
    >
      <PetPortalContent />
    </Suspense>
  );
}