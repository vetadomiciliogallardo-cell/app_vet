"use client";

import { useMemo, useState } from "react";
import {
  Check,
  FloppyDisk,
  PencilSimple,
  Trash,
  X,
} from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import { formatDate } from "@/lib/hours";
import {
  STATUS_LABEL,
  SPECIES_LABEL,
  type Appointment,
  type AppointmentStatus,
  type Species,
} from "@/lib/types";
import { supabase } from "@/lib/supabase";

async function getAuthHeaders(): Promise<HeadersInit> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const STATUSES: AppointmentStatus[] = [
  "pendiente",
  "confirmada",
  "realizada",
  "cancelada",
];

const TONE: Record<AppointmentStatus, string> = {
  pendiente: "bg-amber-100 text-amber-800",
  confirmada: "bg-support text-brand",
  realizada: "bg-brand text-white",
  cancelada: "bg-coral/15 text-[#A83A1E]",
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export default function AppointmentsView({ query }: { query: string }) {
  const appointments = useData((s) => s.appointments);
  const patients = useData((s) => s.patients);
  const settings = useData((s) => s.settings);
  const setStatus = useData((s) => s.setAppointmentStatus);
  const updateAppointment = useData((s) => s.updateAppointment);
  const remove = useData((s) => s.removeAppointment);
  const savePatient = useData((s) => s.savePatient);

  const [filter, setFilter] = useState<"todas" | AppointmentStatus>("todas");
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...appointments]
      .filter((a) => (filter === "todas" ? true : a.status === filter))
      .filter((a) => {
        if (!q) return true;
        const extraNames = (a.additionalPets ?? []).map((p) => p.pet).join(" ");
        return [a.owner, a.pet, extraNames, a.service, a.code, a.phone]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [appointments, filter, query]);

  const patientExists = (petName: string, phone: string, owner: string) => {
    const pet = normalize(petName);
    const normPhone = normalize(phone);
    const normOwner = normalize(owner);
    return patients.some(
      (p) =>
        normalize(p.pet) === pet &&
        ((normPhone && normalize(p.phone) === normPhone) ||
          (normOwner && normalize(p.owner) === normOwner))
    );
  };

  const allPetsSaved = (a: Appointment) => {
    const allNames = [
      a.pet,
      ...(a.additionalPets ?? []).map((p) => p.pet).filter(Boolean),
    ];
    return allNames.every((name) => patientExists(name, a.phone, a.owner));
  };

  const handleSaveToPatients = (a: Appointment) => {
    const baseNotes: string[] = [];
    if (a.address?.trim() || a.comuna?.trim()) {
      const addr = [a.address?.trim(), a.unit?.trim(), a.comuna?.trim()]
        .filter(Boolean)
        .join(", ");
      baseNotes.push(`Dirección: ${addr}`);
    }
    if (a.reference?.trim()) baseNotes.push(`Referencia: ${a.reference.trim()}`);
    if (a.email?.trim()) baseNotes.push(`Correo: ${a.email.trim()}`);
    baseNotes.push(`Registrado desde cita ${a.code}`);

    const savedNames: string[] = [];

    // 1. Mascota principal
    if (!patientExists(a.pet, a.phone, a.owner)) {
      const noteParts: string[] = [];
      if (a.reason?.trim()) noteParts.push(`Motivo: ${a.reason.trim()}`);
      if (a.notes?.trim()) noteParts.push(`Notas: ${a.notes.trim()}`);
      noteParts.push(...baseNotes);

      savePatient({
        pet: a.pet,
        species: a.species,
        breed: a.breed || "",
        age: a.age || "",
        owner: a.owner,
        phone: a.phone,
        notes: "",
        extraInfo: noteParts.join(" · "),
        alerts: "",
      });
      savedNames.push(a.pet);
    }

    // 2. Mascotas adicionales
    for (const extra of a.additionalPets ?? []) {
      if (!extra.pet?.trim()) continue;
      if (patientExists(extra.pet, a.phone, a.owner)) continue;

      const noteParts: string[] = [];
      if (extra.reason?.trim()) noteParts.push(`Motivo: ${extra.reason.trim()}`);
      noteParts.push(...baseNotes);

      savePatient({
        pet: extra.pet.trim(),
        species: extra.species,
        breed: extra.breed?.trim() || "",
        age: extra.age?.trim() || "",
        owner: a.owner,
        phone: a.phone,
        notes: "",
        extraInfo: noteParts.join(" · "),
        alerts: "",
      });
      savedNames.push(extra.pet.trim());
    }

    if (savedNames.length > 0) {
      setSavedNotice(
        `${savedNames.join(", ")} (${a.owner}) se ${
          savedNames.length === 1 ? "guardó" : "guardaron"
        } en Pacientes.`
      );
      window.setTimeout(() => setSavedNotice(null), 3500);
    }
  };

    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        const service = settings.services.find((s) => s.name === editing.service);
        const comuna = settings.comunas.find((c) => c.name === editing.comuna);
        const price = service?.price ?? editing.price;
        const fee = comuna?.fee ?? editing.fee;

        const updated: Appointment = {
          ...editing,
          serviceId: service?.id ?? editing.serviceId,
          serviceName: editing.service,
          price,
          fee,
          total: price + fee,
        };

        let nextCalendarEventId = updated.calendarEventId;

        // 1. Si ya tenía evento en Calendar y se va a reprogramar o cancelar, borramos el anterior
        if (updated.calendarEventId) {
          try {
            await fetch("/api/calendar", {
              method: "DELETE",
              headers: await getAuthHeaders(),
              body: JSON.stringify({ eventId: updated.calendarEventId }),
            });
            nextCalendarEventId = undefined;
          } catch {
            /* error silencioso de red */
          }
        }

        // 2. Si el estado es confirmada, creamos el evento actualizado en Calendar
        if (updated.status === "confirmada") {
          try {
            const res = await fetch("/api/calendar", {
              method: "POST",
              headers: await getAuthHeaders(),
              body: JSON.stringify(updated),
            });
            const data = await res.json();
            if (data.ok && data.eventId) {
              nextCalendarEventId = data.eventId;
            }
          } catch {
            /* error silencioso de red */
          }
        }

        updateAppointment(updated.id, {
          ...updated,
          calendarEventId: nextCalendarEventId,
        });
        setEditing(null);
      };
  
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {(["todas", ...STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${
              filter === s
                ? "bg-brand text-white"
                : "bg-white text-sage ring-1 ring-support hover:text-brand"
            }`}
          >
            {s === "todas" ? "Todas" : STATUS_LABEL[s]}
          </button>
        ))}
        <span className="ml-auto text-[14px] text-sage">
          {rows.length} {rows.length === 1 ? "cita" : "citas"}
        </span>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-2xl bg-support px-4 py-3 text-[14px] font-semibold text-brand ring-1 ring-brand/15">
          <Check size={18} weight="bold" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-support">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-support text-[12px] uppercase tracking-[0.12em] text-sage">
                <th className="px-5 py-3.5 font-semibold">Código</th>
                <th className="px-5 py-3.5 font-semibold">Dueño</th>
                <th className="px-5 py-3.5 font-semibold">Mascota</th>
                <th className="px-5 py-3.5 font-semibold">Servicio</th>
                <th className="px-5 py-3.5 font-semibold">Fecha</th>
                <th className="px-5 py-3.5 font-semibold">Hora</th>
                <th className="px-5 py-3.5 font-semibold">Estado</th>
                <th className="px-5 py-3.5 text-right font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a, i) => {
                const alreadySaved = allPetsSaved(a);
                const extraCount = a.additionalPets?.length ?? 0;
                const duration = a.durationHours ?? extraCount + 2;
                return (
                  <tr
                    key={a.id}
                    className={`border-b border-support/60 last:border-0 ${
                      i % 2 === 1 ? "bg-mint" : "bg-white"
                    }`}
                  >
                    <td className="px-5 py-3.5 font-semibold tabular-nums text-brand">
                      {a.code}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{a.owner}</p>
                      <p className="text-[13px] tabular-nums text-sage">{a.phone}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">
                        {a.pet}
                        {extraCount > 0 && (
                          <span className="ml-1.5 rounded-full bg-support px-2 py-0.5 text-[11px] font-semibold text-brand">
                            +{extraCount}
                          </span>
                        )}
                      </p>
                      <p className="text-[13px] text-sage">
                        {SPECIES_LABEL[a.species]}
                        {extraCount > 0 &&
                          ` · ${(a.additionalPets ?? [])
                            .map((p) => p.pet)
                            .join(", ")}`}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-sage">{a.service}</td>
                    <td className="px-5 py-3.5 tabular-nums text-sage">
                      {formatDate(a.date)}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold tabular-nums text-ink">{a.time}</p>
                      <p className="text-[12px] text-sage">{duration} h bloq.</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-[13px] font-semibold ${TONE[a.status]}`}
                        >
                          {STATUS_LABEL[a.status]}
                        </span>
                        <select
                          aria-label={`Cambiar estado de la cita ${a.code}`}
                          value={a.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as AppointmentStatus;
                            setStatus(a.id, nextStatus);

                            // Si pasa a confirmada y aún no tiene evento en Calendar -> lo crea
                            if (nextStatus === "confirmada" && !a.calendarEventId) {
                              try {
                                const res = await fetch("/api/calendar", {
                                  method: "POST",
                                  headers: await getAuthHeaders(),
                                  body: JSON.stringify(a),
                                });
                                const data = await res.json();
                                if (data.ok && data.eventId) {
                                  updateAppointment(a.id, {
                                    calendarEventId: data.eventId,
                                  });
                                }
                              } catch {
                                /* error silencioso de red */
                              }
                            }

                            // Si pasa a cancelada y tenía evento -> lo elimina del Calendar
                            if (nextStatus === "cancelada" && a.calendarEventId) {
                              try {
                                await fetch("/api/calendar", {
                                  method: "DELETE",
                                  headers: await getAuthHeaders(),
                                  body: JSON.stringify({
                                    eventId: a.calendarEventId,
                                  }),
                                });
                                updateAppointment(a.id, {
                                  calendarEventId: undefined,
                                });
                              } catch {
                                /* error silencioso de red */
                              }
                            }
                          }}
                          className="rounded-full border border-support bg-white px-2.5 py-1 text-[13px] font-medium text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABEL[s]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveToPatients(a)}
                          disabled={alreadySaved}
                          title={
                            alreadySaved
                              ? "Todas las mascotas ya están en Pacientes"
                              : "Guardar en Pacientes"
                          }
                          aria-label={
                            alreadySaved
                              ? `${a.pet} ya está guardado en Pacientes`
                              : `Guardar ${a.pet} en Pacientes`
                          }
                          className={`inline-grid h-9 w-9 place-items-center rounded-full transition-colors ${
                            alreadySaved
                              ? "cursor-default bg-emerald-100 text-emerald-700"
                              : "bg-support text-brand hover:bg-brand hover:text-white"
                          }`}
                        >
                          {alreadySaved ? (
                            <Check size={17} weight="bold" />
                          ) : (
                            <FloppyDisk size={17} weight="duotone" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...a,
                              durationHours:
                                a.durationHours ??
                                (a.additionalPets?.length ?? 0) + 2,
                            })
                          }
                          aria-label={`Editar cita ${a.code}`}
                          title={`Editar cita ${a.code}`}
                          className="inline-grid h-9 w-9 place-items-center rounded-full bg-support text-brand transition-colors hover:bg-brand hover:text-white"
                        >
                          <PencilSimple size={17} weight="duotone" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = window.confirm(
                              `¿Seguro que deseas eliminar la cita ${a.code} de ${a.owner} (${a.pet})?\n\nSe eliminará de la base de datos${
                                a.calendarEventId ? " y de Google Calendar" : ""
                              }.`
                            );
                            if (!ok) return;

                            if (a.calendarEventId) {
                              await fetch("/api/calendar", {
                                method: "DELETE",
                                headers: await getAuthHeaders(),
                                body: JSON.stringify({
                                  eventId: a.calendarEventId,
                                }),
                              }).catch(() => {});
                            }

                            remove(a.id);
                          }}
                          aria-label={`Eliminar cita ${a.code}`}
                          title={`Eliminar cita ${a.code}`}
                          className="inline-grid h-9 w-9 place-items-center rounded-full bg-coral/12 text-[#A83A1E] transition-colors hover:bg-coral hover:text-white"
                        >
                          <Trash size={17} weight="duotone" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sage">
                    No hay citas que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 py-8 backdrop-blur-xs">
          <div className="my-auto w-full max-w-[600px] rounded-[28px] bg-white p-6 shadow-xl ring-1 ring-support">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-[22px] font-bold text-ink">
                  Editar cita {editing.code}
                </h3>
                <p className="text-[13px] text-sage">
                  Los cambios se guardan directamente en Supabase.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="grid h-9 w-9 place-items-center rounded-full bg-mint text-sage hover:text-ink"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEdit}
              className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <label className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Dueño
                </span>
                <input
                  value={editing.owner}
                  onChange={(e) =>
                    setEditing({ ...editing, owner: e.target.value })
                  }
                  required
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Teléfono
                </span>
                <input
                  value={editing.phone}
                  onChange={(e) =>
                    setEditing({ ...editing, phone: e.target.value })
                  }
                  required
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Mascota
                </span>
                <input
                  value={editing.pet}
                  onChange={(e) =>
                    setEditing({ ...editing, pet: e.target.value })
                  }
                  required
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Especie
                </span>
                <select
                  value={editing.species}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      species: e.target.value as Species,
                    })
                  }
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                >
                  <option value="perro">Perro</option>
                  <option value="gato">Gato</option>
                  <option value="otro">Otro</option>
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Servicio
                </span>
                <select
                  value={editing.service}
                  onChange={(e) =>
                    setEditing({ ...editing, service: e.target.value })
                  }
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                >
                  {settings.services.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Fecha
                </span>
                <input
                  type="date"
                  value={editing.date}
                  onChange={(e) =>
                    setEditing({ ...editing, date: e.target.value })
                  }
                  required
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Hora
                </span>
                <input
                  type="time"
                  value={editing.time}
                  onChange={(e) =>
                    setEditing({ ...editing, time: e.target.value })
                  }
                  required
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Horas bloqueadas
                </span>
                <select
                  value={editing.durationHours ?? 2}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      durationHours: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                >
                  <option value={2}>2 horas (1 masc. + traslado)</option>
                  <option value={3}>3 horas (2 masc. + traslado)</option>
                  <option value={4}>4 horas (3 masc. + traslado)</option>
                  <option value={5}>5 horas (4 masc. + traslado)</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Estado
                </span>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as AppointmentStatus,
                    })
                  }
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Comuna
                </span>
                <select
                  value={editing.comuna}
                  onChange={(e) =>
                    setEditing({ ...editing, comuna: e.target.value })
                  }
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                >
                  {settings.comunas.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Dirección
                </span>
                <input
                  value={editing.address}
                  onChange={(e) =>
                    setEditing({ ...editing, address: e.target.value })
                  }
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-1 block text-[13px] font-semibold text-ink">
                  Notas
                </span>
                <input
                  value={editing.notes}
                  onChange={(e) =>
                    setEditing({ ...editing, notes: e.target.value })
                  }
                  className="w-full rounded-2xl border border-support bg-mint px-3.5 py-2.5 text-[14px] outline-none focus:border-brand"
                />
              </label>

              <div className="mt-2 flex items-center justify-end gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full bg-mint px-5 py-2.5 text-[14px] font-semibold text-sage hover:text-ink"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-brand px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-brand-soft"
                >
                  Guardar cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}