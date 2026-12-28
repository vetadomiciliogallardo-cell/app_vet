"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle, PawPrint } from "@phosphor-icons/react";
import { SERVICE_NAMES, TIME_SLOTS, type Appointment, type Species } from "@/lib/types";
import { formatDate, todayISO } from "@/lib/hours";
import { clp } from "@/lib/dates";
import { useData } from "@/lib/store";

interface FormState {
  owner: string;
  phone: string;
  pet: string;
  species: Species;
  service: string;
  date: string;
  time: string;
  notes: string;
  comuna: string;
  address: string;
  unit: string;
  reference: string;
}

const EMPTY: FormState = {
  owner: "",
  phone: "",
  pet: "",
  species: "perro",
  service: SERVICE_NAMES[0],
  date: "",
  time: "",
  notes: "",
  comuna: "",
  address: "",
  unit: "",
  reference: "",
};

export default function BookingSection() {
  const hydrate = useData((s) => s.hydrate);
  const addAppointment = useData((s) => s.addAppointment);
  const appointments = useData((s) => s.appointments);
  const settings = useData((s) => s.settings);

  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [confirmed, setConfirmed] = useState<Appointment | null>(null);
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    hydrate();
    setMinDate(todayISO());
  }, [hydrate]);

  const takenSlots = useMemo(() => {
    if (!form.date) return new Set<string>();
    return new Set(
      appointments
        .filter((a) => a.date === form.date && a.status !== "cancelada")
        .map((a) => a.time)
    );
  }, [appointments, form.date]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.owner.trim()) e.owner = "Escribe el nombre del dueño.";
    if (!/^[\d\s+()-]{6,}$/.test(form.phone.trim()))
      e.phone = "Ingresa un teléfono válido (mínimo 6 dígitos).";
    if (!form.pet.trim()) e.pet = "Escribe el nombre de la mascota.";
    if (!form.service) e.service = "Elige un servicio.";
    if (!form.comuna) e.comuna = "Elige la comuna donde está tu mascota.";
    if (!form.address.trim())
      e.address = "Indica la calle y número del domicilio.";
    if (!form.date) e.date = "Elige una fecha.";
    if (!form.time) e.time = "Elige una hora disponible.";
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
    const created = addAppointment({
      owner: form.owner.trim(),
      phone: form.phone.trim(),
      email: "",
      pet: form.pet.trim(),
      species: form.species,
      breed: "",
      age: "",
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
    });
    setConfirmed(created);
    setForm(EMPTY);
  };

  return (
    <section id="agendar" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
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
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Nombre del dueño" error={errors.owner}>
                  <input
                    value={form.owner}
                    onChange={(e) => set("owner", e.target.value)}
                    placeholder="María Fernández"
                    className={inputCls(!!errors.owner)}
                  />
                </Field>

                <Field label="Teléfono" error={errors.phone}>
                  <input
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="9 8765 4321"
                    inputMode="tel"
                    className={inputCls(!!errors.phone)}
                  />
                </Field>

                <Field label="Nombre de la mascota" error={errors.pet}>
                  <input
                    value={form.pet}
                    onChange={(e) => set("pet", e.target.value)}
                    placeholder="Rocco"
                    className={inputCls(!!errors.pet)}
                  />
                </Field>

                <Field label="Especie">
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

                <Field label="Servicio requerido" error={errors.service}>
                  <select
                    value={form.service}
                    onChange={(e) => set("service", e.target.value)}
                    className={inputCls(!!errors.service)}
                  >
                    {SERVICE_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Fecha" error={errors.date}>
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

                <Field label="Hora disponible" error={errors.time}>
                  <select
                    value={form.time}
                    onChange={(e) => set("time", e.target.value)}
                    className={inputCls(!!errors.time)}
                  >
                    <option value="">Selecciona una hora</option>
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot} disabled={takenSlots.has(slot)}>
                        {slot}
                        {takenSlots.has(slot) ? " · ocupado" : ""}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Comuna del domicilio" error={errors.comuna}>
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

                <Field label="Calle y número" error={errors.address}>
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

                <Field label="Motivo o notas">
                  <input
                    value={form.notes}
                    onChange={(e) => set("notes", e.target.value)}
                    placeholder="Cojera leve, control, vacuna…"
                    className={inputCls(false)}
                  />
                </Field>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="rounded-full bg-coral px-7 py-3.5 text-[16px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                >
                  Confirmar cita
                </button>
                <p className="text-[14px] text-sage">
                  Campos obligatorios: dueño, teléfono, mascota, servicio, fecha y hora.
                </p>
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
                  d: "Llamamos al número indicado para validar la hora.",
                },
                {
                  t: "Te informamos",
                  d: "Te contactamos cuando vallamos a tu domicilio.",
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
            Te llamaremos al {appointment.phone} para confirmar.
          </p>
        </div>
      </div>

      <dl className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          ["Dueño", appointment.owner],
          ["Mascota", appointment.pet],
          ["Servicio", appointment.service],
          ["Dirección", `${appointment.address}, ${appointment.comuna}`],
          ["Fecha", formatDate(appointment.date)],
          ["Hora", appointment.time],
          ["Total estimado", clp(appointment.total)],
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
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[14px] font-semibold text-ink">{label}</span>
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
