"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle, PawPrint } from "@phosphor-icons/react";
import { type Appointment, type ExtraPet, type Species } from "@/lib/types";
import { formatDate, isSlotBlocked, todayISO } from "@/lib/hours";
import { clp } from "@/lib/dates";
import { useData } from "@/lib/store";

interface FormState {
  owner: string;
  phone: string;
  pet: string;
  species: Species;
  breed: string;
  age: string;
  service: string;
  date: string;
  time: string;
  notes: string;
  comuna: string;
  address: string;
  unit: string;
  reference: string;
}

function buildSlots(open: string, close: string, stepMinutes: number): string[] {
  const [oh, om] = open.split(":").map(Number);
  const [ch, cm] = close.split(":").map(Number);
  if (Number.isNaN(oh) || Number.isNaN(ch)) return [];
  const start = oh * 60 + (om || 0);
  const end = ch * 60 + (cm || 0);
  const slots: string[] = [];
  for (let t = start; t < end; t += stepMinutes) {
    const h = String(Math.floor(t / 60)).padStart(2, "0");
    const m = String(t % 60).padStart(2, "0");
    slots.push(`${h}:${m}`);
  }
  return slots;
}

function emptyExtraPet(): ExtraPet {
  return { pet: "", species: "perro", breed: "", age: "", reason: "" };
}

export default function BookingSection() {
  const hydrate = useData((s) => s.hydrate);
  const addAppointment = useData((s) => s.addAppointment);
  const appointments = useData((s) => s.appointments);
  const settings = useData((s) => s.settings);

  const serviceOptions = settings.services.map((s) => s.name);

  const [form, setForm] = useState<FormState>({
    owner: "",
    phone: "",
    pet: "",
    species: "perro",
    breed: "",
    age: "",
    service: serviceOptions[0] ?? "",
    date: "",
    time: "",
    notes: "",
    comuna: "",
    address: "",
    unit: "",
    reference: "",
  });
  const [petCount, setPetCount] = useState(1);
  const [extraPets, setExtraPets] = useState<ExtraPet[]>([]);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState | "extraPets", string>>
  >({});
  const [confirmed, setConfirmed] = useState<Appointment | null>(null);
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    hydrate();
    setMinDate(todayISO());
  }, [hydrate]);
  useEffect(() => {
    hydrate();
    setMinDate(todayISO());
  }, [hydrate]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const owner = params.get("owner");
    const phone = params.get("phone");
    const pet = params.get("pet");
    const species = params.get("species");
    const breed = params.get("breed");
    const age = params.get("age");

    if (!owner && !phone && !pet) return;

    setForm((prev) => ({
      ...prev,
      ...(owner ? { owner } : {}),
      ...(phone ? { phone } : {}),
      ...(pet ? { pet } : {}),
      ...(species === "perro" || species === "gato" || species === "otro"
        ? { species }
        : {}),
      ...(breed ? { breed } : {}),
      ...(age ? { age } : {}),
    }));
  }, []);

  const durationHours = petCount + 1; // 1 h por mascota + 1 h traslado

  const dayAppointments = useMemo(() => {
    if (!form.date) return [];
    return appointments.filter(
      (a) => a.date === form.date && a.status !== "cancelada"
    );
  }, [appointments, form.date]);

  const isBlockedDate = useMemo(() => {
    if (!form.date) return false;
    return settings.blockedDates.some((b) => b.date === form.date);
  }, [settings.blockedDates, form.date]);

  const availableSlots = useMemo(() => {
    if (!form.date || isBlockedDate) return [];
    const [y, m, d] = form.date.split("-").map(Number);
    const weekday = new Date(y, (m || 1) - 1, d || 1).getDay();
    const dayCfg = settings.days.find((dc) => dc.weekday === weekday);
    if (!dayCfg || !dayCfg.enabled) return [];

    const all = buildSlots(dayCfg.open, dayCfg.close, dayCfg.slot || 60);

    // Si la fecha elegida es hoy, solo mostrar desde la hora actual en adelante
    if (form.date === todayISO()) {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      return all.filter((slot) => {
        const [sh, sm] = slot.split(":").map(Number);
        return sh * 60 + (sm || 0) > nowMinutes;
      });
    }

    return all;
  }, [form.date, isBlockedDate, settings.days]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handlePetCountChange = (count: number) => {
    setPetCount(count);
    setForm((f) => ({ ...f, time: "" }));
    setErrors((e) => ({ ...e, extraPets: undefined, time: undefined }));
    const needed = Math.max(0, count - 1);
    setExtraPets((prev) => {
      const next = prev.slice(0, needed);
      while (next.length < needed) next.push(emptyExtraPet());
      return next;
    });
  };

  const updateExtraPet = (index: number, patch: Partial<ExtraPet>) => {
    setExtraPets((prev) =>
      prev.map((p, i) => (i === index ? { ...p, ...patch } : p))
    );
    setErrors((e) => ({ ...e, extraPets: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<keyof FormState | "extraPets", string>> = {};
    if (!form.owner.trim()) e.owner = "Escribe el nombre del dueño.";
    if (!/^[\d\s+()-]{6,}$/.test(form.phone.trim()))
      e.phone = "Ingresa un teléfono válido (mínimo 6 dígitos).";
    if (!form.pet.trim()) e.pet = "Escribe el nombre de la mascota.";
    if (extraPets.some((p) => !p.pet.trim()))
      e.extraPets = "Completa el nombre de cada mascota adicional.";
    if (!form.service) e.service = "Elige un servicio.";
    if (!form.comuna) e.comuna = "Elige la comuna donde está tu mascota.";
    if (!form.address.trim())
      e.address = "Indica la calle y número del domicilio.";
    if (!form.date) e.date = "Elige una fecha.";
    if (isBlockedDate) e.date = "No hay atención en esa fecha.";
    if (!form.time) e.time = "Elige una hora disponible.";
    else if (isSlotBlocked(form.time, durationHours, dayAppointments))
      e.time = "Ese horario se cruza con otra cita o su traslado.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    const service = settings.services.find((s) => s.name === form.service);
    const comuna = settings.comunas.find((c) => c.name === form.comuna);
    const price = service?.price ?? 0;
    const fee = comuna?.fee ?? 0;
    const cleanExtras = extraPets.map((p) => ({
      pet: p.pet.trim(),
      species: p.species,
      breed: p.breed?.trim() || "",
      age: p.age?.trim() || "",
      reason: p.reason?.trim() || "",
    }));

    const created = addAppointment({
      owner: form.owner.trim(),
      phone: form.phone.trim(),
      email: "",
      pet: form.pet.trim(),
      species: form.species,
      breed: form.breed.trim(),
      age: form.age.trim(),
      reason: form.notes.trim(),
      address: form.address.trim(),
      comuna: form.comuna,
      unit: form.unit.trim(),
      reference: form.reference.trim(),
      mapLink: "",
      serviceId: service?.id ?? "",
      serviceName: form.service,
      service: form.service,
      notes: form.notes.trim(),
      price,
      fee,
      total: price + fee,
      date: form.date,
      time: form.time,
      durationHours,
      additionalPets: cleanExtras,
    });

    fetch("/api/notify-telegram", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify(created),
    }).catch(() => {});

    setConfirmed(created);
    setForm({
      owner: "",
      phone: "",
      pet: "",
      species: "perro",
      breed: "",
      age: "",
      service: serviceOptions[0] ?? "",
      date: "",
      time: "",
      notes: "",
      comuna: "",
      address: "",
      unit: "",
      reference: "",
    });
    setPetCount(1);
    setExtraPets([]);
  };

  return (
    <section id="agendar" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-brand-soft">
            Agendar cita
          </p>
          <h2 className="mt-3 font-display text-[34px] font-bold leading-[1.05] tracking-tight text-ink md:text-[46px]">
            Reserva el turno de tu mascota en dos minutos
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-sage">
            Completa el formulario y te entregamos un número de cita. Te llamamos
            para confirmar la hora exacta.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
          {confirmed ? (
            <Ticket appointment={confirmed} onNew={() => setConfirmed(null)} />
          ) : (
            <form
              onSubmit={submit}
              noValidate
              className="rounded-[28px] bg-mint p-6 ring-1 ring-support sm:p-8"
            >
              <p className="mb-5 text-[14px] text-sage">
                Los campos marcados con <span className="font-bold text-coral">*</span> son obligatorios.
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Nombre del dueño" required error={errors.owner}>
                  <input
                    value={form.owner}
                    onChange={(e) => set("owner", e.target.value)}
                    placeholder="María Fernández"
                    className={inputCls(!!errors.owner)}
                  />
                </Field>

                <Field label="Teléfono" required error={errors.phone}>
                  <input
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="9 8765 4321"
                    inputMode="tel"
                    className={inputCls(!!errors.phone)}
                  />
                </Field>

                <Field label="¿Cuántas mascotas se atenderán?">
                  <select
                    value={petCount}
                    onChange={(e) => handlePetCountChange(Number(e.target.value))}
                    className={inputCls(false)}
                  >
                    <option value={1}>1 mascota</option>
                    <option value={2}>2 mascotas</option>
                    <option value={3}>3 mascotas</option>
                    <option value={4}>4 mascotas</option>
                  </select>
                </Field>

                <Field label="Servicio requerido" required error={errors.service}>
                  <select
                    value={form.service}
                    onChange={(e) => set("service", e.target.value)}
                    className={inputCls(!!errors.service)}
                  >
                    {serviceOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  label={petCount > 1 ? "Nombre mascota 1" : "Nombre de la mascota"}
                  required
                  error={errors.pet}
                >
                  <input
                    value={form.pet}
                    onChange={(e) => set("pet", e.target.value)}
                    placeholder="Rocco"
                    className={inputCls(!!errors.pet)}
                  />
                </Field>

                <Field label={petCount > 1 ? "Especie mascota 1" : "Especie"}>
                  <select
                    value={form.species}
                    onChange={(e) => set("species", e.target.value as Species)}
                    className={inputCls(false)}
                  >
                    <option value="perro">Perro</option>
                    <option value="gato">Gato</option>
                    <option value="otro">Otro</option>
                  </select>
                </Field>

                <Field label={petCount > 1 ? "Raza mascota 1 (opcional)" : "Raza (opcional)"}>
                  <input
                    value={form.breed}
                    onChange={(e) => set("breed", e.target.value)}
                    placeholder="Mestizo, Labrador…"
                    className={inputCls(false)}
                  />
                </Field>

                <Field label={petCount > 1 ? "Edad mascota 1 (opcional)" : "Edad (opcional)"}>
                  <input
                    value={form.age}
                    onChange={(e) => set("age", e.target.value)}
                    placeholder="3 años, 6 meses…"
                    className={inputCls(false)}
                  />
                </Field>

                {extraPets.length > 0 && (
                  <div className="flex flex-col gap-4 sm:col-span-2">
                    {extraPets.map((ep, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-white/80 p-4 ring-1 ring-support"
                      >
                        <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
                          Mascota {idx + 2}
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <Field label="Nombre" required>
                            <input
                              value={ep.pet}
                              onChange={(e) =>
                                updateExtraPet(idx, { pet: e.target.value })
                              }
                              placeholder="Luna"
                              className={inputCls(false)}
                            />
                          </Field>
                          <Field label="Especie">
                            <select
                              value={ep.species}
                              onChange={(e) =>
                                updateExtraPet(idx, {
                                  species: e.target.value as Species,
                                })
                              }
                              className={inputCls(false)}
                            >
                              <option value="perro">Perro</option>
                              <option value="gato">Gato</option>
                              <option value="otro">Otro</option>
                            </select>
                          </Field>
                          <Field label="Raza (opcional)">
                            <input
                              value={ep.breed ?? ""}
                              onChange={(e) =>
                                updateExtraPet(idx, { breed: e.target.value })
                              }
                              placeholder="Mestizo, Poodle…"
                              className={inputCls(false)}
                            />
                          </Field>
                          <Field label="Edad (opcional)">
                            <input
                              value={ep.age ?? ""}
                              onChange={(e) =>
                                updateExtraPet(idx, { age: e.target.value })
                              }
                              placeholder="2 años, 8 meses…"
                              className={inputCls(false)}
                            />
                          </Field>
                          <div className="sm:col-span-2">
                            <Field label="Motivo o notas (opcional)">
                              <input
                                value={ep.reason ?? ""}
                                onChange={(e) =>
                                  updateExtraPet(idx, { reason: e.target.value })
                                }
                                placeholder="Control, vacuna…"
                                className={inputCls(false)}
                              />
                            </Field>
                          </div>
                        </div>
                      </div>
                    ))}
                    {errors.extraPets && (
                      <p className="text-[13px] font-medium text-coral">
                        {errors.extraPets}
                      </p>
                    )}
                    <p className="text-[13px] text-sage">
                      El valor final por mascota adicional se confirma antes de la visita.
                    </p>
                  </div>
                )}

                <Field label="Fecha" required error={errors.date}>
                  <input
                    type="date"
                    value={form.date}
                    min={minDate || undefined}
                    onChange={(e) => {
                      set("date", e.target.value);
                      set("time", "");
                    }}
                    className={inputCls(!!errors.date)}
                  />
                </Field>

                <Field label="Hora disponible" required error={errors.time}>
                  <select
                    value={form.time}
                    onChange={(e) => set("time", e.target.value)}
                    disabled={!form.date || availableSlots.length === 0}
                    className={inputCls(!!errors.time)}
                  >
                    <option value="">
                      {!form.date
                        ? "Elige una fecha primero"
                        : isBlockedDate
                          ? "Fecha sin atención"
                          : availableSlots.length === 0
                            ? "Sin horarios disponibles"
                            : "Selecciona una hora"}
                    </option>
                    {availableSlots.map((slot) => {
                      const blocked = isSlotBlocked(
                        slot,
                        durationHours,
                        dayAppointments
                      );
                      return (
                        <option key={slot} value={slot} disabled={blocked}>
                          {slot}
                          {blocked ? " · ocupado" : ""}
                        </option>
                      );
                    })}
                  </select>
                </Field>

                <Field label="Comuna del domicilio" required error={errors.comuna}>
                  <select
                    value={form.comuna}
                    onChange={(e) => set("comuna", e.target.value)}
                    className={inputCls(!!errors.comuna)}
                  >
                    <option value="">Selecciona una comuna</option>
                    {settings.comunas.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                        {c.fee > 0 ? ` · traslado ${clp(c.fee)}` : ""}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Calle y número" required error={errors.address}>
                  <input
                    value={form.address}
                    onChange={(e) => set("address", e.target.value)}
                    placeholder="Av. Irarrázaval 3420"
                    className={inputCls(!!errors.address)}
                  />
                </Field>

                <Field label="Depto / casa">
                  <input
                    value={form.unit}
                    onChange={(e) => set("unit", e.target.value)}
                    placeholder="Depto 704, block B"
                    className={inputCls(false)}
                  />
                </Field>

                <Field label="Referencias para llegar">
                  <input
                    value={form.reference}
                    onChange={(e) => set("reference", e.target.value)}
                    placeholder="Frente a la plaza, portón verde"
                    className={inputCls(false)}
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Motivo o notas">
                    <input
                      value={form.notes}
                      onChange={(e) => set("notes", e.target.value)}
                      placeholder="Cojera leve, control, vacuna…"
                      className={inputCls(false)}
                    />
                  </Field>
                </div>
              </div>

              <div className="mt-7">
                <button
                  type="submit"
                  className="rounded-full bg-coral px-7 py-3.5 text-[16px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                >
                  Confirmar cita
                </button>
              </div>
            </form>
          )}

          <aside className="rounded-[28px] bg-brand p-7 text-white">
            <h3 className="font-display text-[22px] font-semibold leading-snug tracking-tight">
              Cómo funciona tu cita
            </h3>
            <ol className="mt-6 flex flex-col gap-5">
              {[
                {
                  t: "Reserva en línea",
                  d: "Eliges servicio, día y hora entre los turnos libres.",
                },
                {
                  t: "Te confirmamos",
                  d: "Nos pondremos en contacto contigo por llamada o WhatsApp al número indicado para validar la hora.",
                },
                {
                  t: "Te informamos",
                  d: "Te contactamos cuando vayamos a tu domicilio.",
                },
              ].map((step, i) => (
                <li key={step.t} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/12 font-display text-[15px] font-semibold text-mist">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-display text-[17px] font-semibold">
                      {step.t}
                    </span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-mist">
                      {step.d}
                    </span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-8 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-mist">
                Urgencias
              </p>
              <p className="mt-2 font-display text-[20px] font-semibold">
                WhatsApp empresa (próximamente)
              </p>
              <p className="mt-1 text-[14px] text-mist">
                Atención prioritaria fuera de horario con aviso previo.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Ticket({
  appointment,
  onNew,
}: {
  appointment: Appointment;
  onNew: () => void;
}) {
  const extraNames =
    appointment.additionalPets?.map((p) => p.pet).filter(Boolean) ?? [];
  const allPets = [appointment.pet, ...extraNames].join(", ");

  return (
    <div className="rounded-[28px] bg-mint p-6 ring-1 ring-support sm:p-8">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-t-full rounded-b-[14px] bg-brand text-white">
          <PawPrint size={30} weight="duotone" />
        </span>
        <div>
          <p className="inline-flex items-center gap-2 text-[15px] font-semibold text-brand">
            <CheckCircle size={20} weight="fill" className="text-coral" />
            Cita registrada
          </p>
          <h3 className="mt-1 font-display text-[28px] font-bold leading-tight tracking-tight text-ink">
            Número de cita {appointment.code}
          </h3>
          <p className="mt-1 text-[15px] text-sage">
             Nos pondremos en contacto contigo por llamada o WhatsApp al{" "}
             {appointment.phone} para validar la hora.
           </p>
        </div>
      </div>

      <dl className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          ["Dueño", appointment.owner],
          ["Mascota(s)", allPets],
          ["Servicio", appointment.service],
          ["Dirección", `${appointment.address}, ${appointment.comuna}`],
          ["Fecha", formatDate(appointment.date)],
          ["Hora", appointment.time],
          ["Valor", "A confirmar según atención y traslado"],
          ["Estado", "Pendiente de confirmación"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-support">
            <dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-sage">
              {k}
            </dt>
            <dd className="mt-1 font-display text-[17px] font-semibold text-ink">
              {v}
            </dd>
          </div>
        ))}
      </dl>

      {appointment.notes && (
        <p className="mt-5 rounded-2xl bg-white px-4 py-3 text-[15px] text-sage ring-1 ring-support">
          <span className="font-semibold text-ink">Notas: </span>
          {appointment.notes}
        </p>
      )}

      <button
        type="button"
        onClick={onNew}
        className="mt-7 rounded-full bg-brand px-6 py-3.5 text-[16px] font-semibold text-white transition-colors hover:bg-brand-soft"
      >
        Agendar otra cita
      </button>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[14px] font-semibold text-ink">
        {label}
        {required && <span className="ml-1 text-coral">*</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-[13px] font-medium text-coral">{error}</span>}
    </label>
  );
}

function inputCls(hasError: boolean) {
  return `w-full rounded-2xl border bg-white px-4 py-3 text-[16px] text-ink outline-none transition-colors placeholder:text-sage/60 focus:border-brand focus:ring-2 focus:ring-brand/15 ${
    hasError ? "border-coral" : "border-support"
  }`;
}