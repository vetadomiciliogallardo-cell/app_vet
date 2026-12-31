"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  PencilSimple,
  Trash,
  X,
  MagnifyingGlass,
  WhatsappLogo,
  Check,
  CalendarBlank,
} from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import {
  SPECIES_LABEL,
  MILESTONE_LABEL,
  type CareMilestone,
  type MilestoneKind,
  type Patient,
  type Species,
} from "@/lib/types";

const PAGE_SIZE = 10;

const EMPTY: Omit<Patient, "id"> = {
  pet: "",
  species: "perro",
  breed: "",
  age: "",
  weight: "",
  owner: "",
  phone: "",
  notes: "",
  alerts: "",
  extraInfo: "",
  milestones: [],
};

const EMPTY_MILESTONE: Omit<CareMilestone, "id"> = {
  kind: "vacuna",
  title: "",
  dueDate: "",
  notes: "",
  done: false,
  brand: "",
  lot: "",
  appliedDate: "",
  vetName: "Dra. Claudia Gallardo",
};

function cleanPhone(phone: string) {
  return phone.replace(/\D/g, "");
}

function formatDateCL(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

function getNextUpcomingMilestone(
  p: Patient,
  maxDays = 15
): { milestone: CareMilestone; isOverdue: boolean } | null {
  const pending = (p.milestones ?? [])
    .filter((m) => !m.done && m.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  if (pending.length === 0) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const limit = new Date(today);
  limit.setDate(limit.getDate() + maxDays);

  for (const m of pending) {
    const [y, mo, d] = m.dueDate.split("-").map(Number);
    if (!y || !mo || !d) continue;
    const due = new Date(y, mo - 1, d);
    if (due <= limit) {
      return { milestone: m, isOverdue: due < today };
    }
  }
  return null;
}

export default function PatientsView({ query }: { query: string }) {
  const patients = useData((s) => s.patients);
  const savePatient = useData((s) => s.savePatient);
  const removePatient = useData((s) => s.removePatient);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState<Omit<Patient, "id">>(EMPTY);
  const [error, setError] = useState("");
  const [localQuery, setLocalQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"todos" | "proximos">("todos");
  const [page, setPage] = useState(1);

  const [newMilestone, setNewMilestone] =
    useState<Omit<CareMilestone, "id">>(EMPTY_MILESTONE);

  const effectiveQuery = (localQuery || query).trim().toLowerCase();

  useEffect(() => {
    setPage(1);
  }, [effectiveQuery, filterMode]);

  const upcomingCount = useMemo(
    () => patients.filter((p) => getNextUpcomingMilestone(p, 15) !== null).length,
    [patients]
  );

  const filtered = useMemo(() => {
    let list = [...patients].reverse();

    if (filterMode === "proximos") {
      list = list
        .filter((p) => getNextUpcomingMilestone(p, 15) !== null)
        .sort((a, b) => {
          const ma = getNextUpcomingMilestone(a, 15)?.milestone.dueDate ?? "";
          const mb = getNextUpcomingMilestone(b, 15)?.milestone.dueDate ?? "";
          return ma.localeCompare(mb);
        });
    }

    if (!effectiveQuery) return list;
    return list.filter((p) =>
      [
        p.pet,
        p.owner,
        p.breed,
        p.age,
        p.weight ?? "",
        p.species,
        p.phone,
        p.alerts ?? "",
        p.notes ?? "",
        p.extraInfo ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(effectiveQuery)
    );
  }, [patients, effectiveQuery, filterMode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const rows = useMemo(
    () =>
      filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  const startNew = () => {
    setEditing(null);
    setForm({ ...EMPTY, milestones: [] });
    setNewMilestone(EMPTY_MILESTONE);
    setError("");
    setOpen(true);
  };

  const startEdit = (p: Patient) => {
    setEditing(p);
    setForm({
      ...EMPTY,
      ...p,
      weight: p.weight ?? "",
      alerts: p.alerts ?? "",
      extraInfo: p.extraInfo ?? "",
      milestones: p.milestones ? [...p.milestones] : [],
    });
    setNewMilestone(EMPTY_MILESTONE);
    setError("");
    setOpen(true);
  };

  const addMilestone = () => {
    if (!newMilestone.title.trim() || !newMilestone.dueDate) return;
    const isVaccine = newMilestone.kind === "vacuna";
    const item: CareMilestone = {
      id: `ms_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind: newMilestone.kind,
      title: newMilestone.title.trim(),
      dueDate: newMilestone.dueDate,
      notes: newMilestone.notes?.trim() || "",
      done: isVaccine && Boolean(newMilestone.appliedDate),
      ...(isVaccine && {
        brand: newMilestone.brand?.trim() || undefined,
        lot: newMilestone.lot?.trim() || undefined,
        appliedDate: newMilestone.appliedDate || undefined,
        vetName: newMilestone.vetName?.trim() || "Dra. Claudia Gallardo",
      }),
    };
    setForm((prev) => ({
      ...prev,
      milestones: [...(prev.milestones ?? []), item].sort((a, b) =>
        a.dueDate.localeCompare(b.dueDate)
      ),
    }));
    setNewMilestone(EMPTY_MILESTONE);
  };

  const toggleMilestone = (id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setForm((prev) => ({
      ...prev,
      milestones: (prev.milestones ?? []).map((m) => {
        if (m.id !== id) return m;
        const nextDone = !m.done;
        if (m.kind === "vacuna" && nextDone) {
          return {
            ...m,
            done: true,
            appliedDate: m.appliedDate || today,
            vetName: m.vetName || "Dra. Claudia Gallardo",
          };
        }
        return { ...m, done: nextDone };
      }),
    }));
  };

  const removeMilestone = (id: string) => {
    setForm((prev) => ({
      ...prev,
      milestones: (prev.milestones ?? []).filter((m) => m.id !== id),
    }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pet.trim() || !form.owner.trim() || !form.phone.trim()) {
      setError("Nombre de la mascota, dueño y teléfono son obligatorios.");
      return;
    }
    savePatient(editing ? { ...form, id: editing.id } : form);
    setOpen(false);
  };

  const shareWhatsApp = (p: Patient) => {
    const digits = cleanPhone(p.phone);
    if (!digits) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const portalUrl = `${origin}/mi-mascota?tel=${encodeURIComponent(digits)}`;
    const upcoming = getNextUpcomingMilestone(p, 15);

    const msg = upcoming
      ? `Hola ${p.owner}, te recordamos desde Vet a Domicilio que a ${p.pet} le corresponde su ${MILESTONE_LABEL[upcoming.milestone.kind].toLowerCase()}: ${upcoming.milestone.title} (${formatDateCL(upcoming.milestone.dueDate)}). ¿Te gustaría agendar una hora?\n\nPuedes revisar su ficha y carnet digital aquí: ${portalUrl}`
      : `Hola ${p.owner}, aquí puedes revisar la ficha y carnet digital de ${p.pet}: ${portalUrl}`;

    const waNumber = digits.startsWith("56") ? digits : `56${digits}`;
    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const field =
    "w-full rounded-xl border border-support bg-mint px-3.5 py-2.5 text-[15px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <MagnifyingGlass
              size={16}
              weight="bold"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sage"
            />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Buscar mascota, dueño, teléfono..."
              className="w-full rounded-full border border-support bg-white py-2 pl-9 pr-4 text-[14px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15"
            />
          </div>

          <div className="inline-flex items-center rounded-full bg-white p-1 ring-1 ring-support">
            <button
              type="button"
              onClick={() => setFilterMode("todos")}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                filterMode === "todos"
                  ? "bg-brand text-white"
                  : "text-sage hover:text-brand"
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("proximos")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                filterMode === "proximos"
                  ? "bg-brand text-white"
                  : "text-sage hover:text-brand"
              }`}
            >
              <CalendarBlank size={14} weight="bold" />
              Próximos 15 días
              {upcomingCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                    filterMode === "proximos"
                      ? "bg-white/20 text-white"
                      : "bg-coral/15 text-[#A83A1E]"
                  }`}
                >
                  {upcomingCount}
                </span>
              )}
            </button>
          </div>

          <p className="text-[14px] text-sage">
            {filtered.length}{" "}
            {filtered.length === 1 ? "paciente" : "pacientes"}
            {effectiveQuery ? " encontrados" : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-soft"
        >
          <Plus size={17} weight="bold" />
          Nuevo paciente
        </button>
      </div>

      <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-support">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-support text-[12px] uppercase tracking-[0.12em] text-sage">
                <th className="px-5 py-3.5 font-semibold">Mascota</th>
                <th className="px-5 py-3.5 font-semibold">Especie</th>
                <th className="px-5 py-3.5 font-semibold">Raza / Peso</th>
                <th className="px-5 py-3.5 font-semibold">Edad</th>
                <th className="px-5 py-3.5 font-semibold">Dueño</th>
                <th className="px-5 py-3.5 font-semibold">Teléfono</th>
                <th className="px-5 py-3.5 font-semibold">Recordatorio</th>
                <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => {
                const upcoming = getNextUpcomingMilestone(p, 15);
                const pendingCount = (p.milestones ?? []).filter(
                  (m) => !m.done
                ).length;
                return (
                  <tr
                    key={p.id}
                    className={`border-b border-support/60 last:border-0 ${
                      i % 2 === 1 ? "bg-mint" : "bg-white"
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink">{p.pet}</p>
                        {upcoming ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              upcoming.isOverdue
                                ? "bg-coral/15 text-[#A83A1E]"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            <CalendarBlank size={12} weight="bold" />
                            {upcoming.milestone.title} ·{" "}
                            {formatDateCL(upcoming.milestone.dueDate)}
                          </span>
                        ) : (
                          pendingCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-support px-2 py-0.5 text-[11px] font-semibold text-brand">
                              <CalendarBlank size={12} weight="bold" />
                              {pendingCount} pend.
                            </span>
                          )
                        )}
                      </div>
                      {p.notes && (
                        <p className="mt-0.5 max-w-[26ch] truncate text-[13px] text-sage">
                          {p.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-support px-3 py-1 text-[13px] font-semibold text-brand">
                        {SPECIES_LABEL[p.species]}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sage">
                      <p>{p.breed || "—"}</p>
                      {p.weight && (
                        <p className="text-[12px] font-medium text-ink/70">
                          {p.weight}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-sage">
                      {p.age || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-ink">{p.owner}</td>
                    <td className="px-5 py-3.5 tabular-nums text-sage">
                      {p.phone}
                    </td>
                    <td className="max-w-[220px] px-5 py-3.5 text-[13px] text-sage">
                      {p.alerts ? (
                        <p className="line-clamp-2 text-ink">{p.alerts}</p>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => shareWhatsApp(p)}
                          title={
                            upcoming
                              ? `Enviar recordatorio de ${upcoming.milestone.title} por WhatsApp`
                              : "Enviar ficha por WhatsApp"
                          }
                          aria-label={
                            upcoming
                              ? `Enviar recordatorio de ${p.pet} por WhatsApp`
                              : `Enviar ficha de ${p.pet} por WhatsApp`
                          }
                          className="grid h-9 w-9 place-items-center rounded-full bg-emerald-100 text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white"
                        >
                          <WhatsappLogo size={17} weight="fill" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          aria-label={`Editar ${p.pet}`}
                          className="grid h-9 w-9 place-items-center rounded-full bg-support text-brand transition-colors hover:bg-brand hover:text-white"
                        >
                          <PencilSimple size={17} weight="duotone" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePatient(p.id)}
                          aria-label={`Eliminar ${p.pet}`}
                          className="grid h-9 w-9 place-items-center rounded-full bg-coral/12 text-[#A83A1E] transition-colors hover:bg-coral hover:text-white"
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
                    {filterMode === "proximos"
                      ? "No hay mascotas con vacunas, desparasitaciones ni controles próximos en los siguientes 15 días."
                      : "No hay pacientes que coincidan con la búsqueda."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1 text-[14px] text-sage">
          <p>
            Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} de{" "}
            {filtered.length} pacientes
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="rounded-full bg-white px-4 py-1.5 font-semibold text-ink ring-1 ring-support hover:text-brand disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="px-2 font-semibold text-ink">
              Página {currentPage} de {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="rounded-full bg-white px-4 py-1.5 font-semibold text-ink ring-1 ring-support hover:text-brand disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 p-4 py-10">
          <form
            onSubmit={submit}
            className="w-full max-w-[620px] rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-30px_rgba(14,90,85,0.8)]"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">
                {editing ? "Editar paciente" : "Nuevo paciente"}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="grid h-9 w-9 place-items-center rounded-full bg-mint text-sage hover:text-brand"
              >
                <X size={17} weight="bold" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">
                  Nombre de la mascota *
                </span>
                <input
                  value={form.pet}
                  onChange={(e) => setForm({ ...form, pet: e.target.value })}
                  className={field}
                  placeholder="Rocco"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">Especie</span>
                <select
                  value={form.species}
                  onChange={(e) =>
                    setForm({ ...form, species: e.target.value as Species })
                  }
                  className={field}
                >
                  <option value="perro">Perro</option>
                  <option value="gato">Gato</option>
                  <option value="otro">Otro</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">Raza</span>
                <input
                  value={form.breed}
                  onChange={(e) => setForm({ ...form, breed: e.target.value })}
                  className={field}
                  placeholder="Labrador mestizo"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">Edad</span>
                <input
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className={field}
                  placeholder="4 años"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">Peso</span>
                <input
                  value={form.weight ?? ""}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  className={field}
                  placeholder="12.5 kg"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">Dueño *</span>
                <input
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                  className={field}
                  placeholder="María Fernández"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[13px] font-semibold text-sage">Teléfono *</span>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={field}
                  placeholder="+56 9 8765 4321"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[13px] font-semibold text-sage">
                  Recordatorio para la doctora (crónico / conducta)
                </span>
                <input
                  value={form.alerts ?? ""}
                  onChange={(e) => setForm({ ...form, alerts: e.target.value })}
                  className={field}
                  placeholder="Ej: Paciente renal crónico, se estresa fácil con secador..."
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[13px] font-semibold text-sage">
                  Notas de la doctora (visible en la ficha del dueño)
                </span>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                  className={field}
                  placeholder="Indicaciones, recomendaciones o comentarios para el dueño…"
                />
              </label>
            </div>

            {/* Próximas fechas / hitos para el portal del dueño */}
            <div className="mt-6 rounded-2xl border border-support bg-mint/50 p-4">
              <div>
                <p className="text-[14px] font-semibold text-ink">
                  Próximas fechas y Carnet Digital de Vacunas
                </p>
                <p className="mt-0.5 text-[12px] text-sage">
                  El dueño podrá ver este calendario y sus vacunas desde su portal.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
                <label className="flex flex-col gap-1 sm:col-span-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-sage">
                    Tipo
                  </span>
                  <select
                    value={newMilestone.kind}
                    onChange={(e) =>
                      setNewMilestone({
                        ...newMilestone,
                        kind: e.target.value as MilestoneKind,
                      })
                    }
                    className="rounded-xl border border-support bg-white px-3 py-2 text-[13px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  >
                    {(Object.keys(MILESTONE_LABEL) as MilestoneKind[]).map((k) => (
                      <option key={k} value={k}>
                        {MILESTONE_LABEL[k]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 sm:col-span-8">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-sage">
                    Nombre / descripción *
                  </span>
                  <input
                    type="text"
                    value={newMilestone.title}
                    onChange={(e) =>
                      setNewMilestone({ ...newMilestone, title: e.target.value })
                    }
                    placeholder="Ej: Vacuna séxtuple o triple felina"
                    className="rounded-xl border border-support bg-white px-3 py-2 text-[13px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-6">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-sage">
                    Próxima dosis / fecha programada *
                  </span>
                  <input
                    type="date"
                    value={newMilestone.dueDate}
                    onChange={(e) =>
                      setNewMilestone({
                        ...newMilestone,
                        dueDate: e.target.value,
                      })
                    }
                    className="rounded-xl border border-support bg-white px-3 py-2 text-[13px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                  />
                </label>

                <div className="flex items-end sm:col-span-6">
                  <button
                    type="button"
                    onClick={addMilestone}
                    disabled={!newMilestone.title.trim() || !newMilestone.dueDate}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Plus size={16} weight="bold" />
                    Agregar a la ficha
                  </button>
                </div>
              </div>

              {/* Campos opcionales solo para vacunas (Carnet Digital) */}
              {newMilestone.kind === "vacuna" && (
                <div className="mt-3 rounded-xl border border-brand/15 bg-white/80 p-3">
                  <p className="text-[12px] font-semibold text-brand">
                    Datos para el Carnet Digital (opcional)
                  </p>
                  <p className="mt-0.5 text-[11px] text-sage">
                    Si dejas &quot;Fecha aplicada&quot; vacía, la vacuna quedará como{" "}
                    <strong className="text-ink">Pendiente</strong>. Si la completas, se marcará como{" "}
                    <strong className="text-emerald-700">Aplicada</strong> con sello digital.
                  </p>

                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-sage">
                        Marca
                      </span>
                      <input
                        type="text"
                        value={newMilestone.brand ?? ""}
                        onChange={(e) =>
                          setNewMilestone({
                            ...newMilestone,
                            brand: e.target.value,
                          })
                        }
                        placeholder="Ej: Nobivac DHPPi"
                        className="rounded-lg border border-support bg-white px-2.5 py-1.5 text-[12px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-sage">
                        Lote / Serie
                      </span>
                      <input
                        type="text"
                        value={newMilestone.lot ?? ""}
                        onChange={(e) =>
                          setNewMilestone({
                            ...newMilestone,
                            lot: e.target.value,
                          })
                        }
                        placeholder="Ej: A123B45"
                        className="rounded-lg border border-support bg-white px-2.5 py-1.5 text-[12px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-sage">
                        Fecha aplicada
                      </span>
                      <input
                        type="date"
                        value={newMilestone.appliedDate ?? ""}
                        onChange={(e) =>
                          setNewMilestone({
                            ...newMilestone,
                            appliedDate: e.target.value,
                          })
                        }
                        className="rounded-lg border border-support bg-white px-2.5 py-1.5 text-[12px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                      />
                    </label>
                  </div>
                </div>
              )}

              {(form.milestones ?? []).length > 0 && (
                <ul className="mt-4 flex flex-col gap-2">
                  {(form.milestones ?? []).map((m) => (
                    <li
                      key={m.id}
                      className="flex items-start justify-between gap-2 rounded-xl bg-white px-3 py-2.5 text-[13px] ring-1 ring-support"
                    >
                      <button
                        type="button"
                        onClick={() => toggleMilestone(m.id)}
                        className="flex flex-1 items-start gap-2.5 text-left"
                      >
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                            m.done
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-support bg-mint"
                          }`}
                        >
                          {m.done && <Check size={12} weight="bold" />}
                        </span>
                        <div className="flex-1">
                          <span
                            className={
                              m.done
                                ? "line-through text-sage"
                                : "font-medium text-ink"
                            }
                          >
                            {MILESTONE_LABEL[m.kind]}: {m.title}
                          </span>
                          {m.kind === "vacuna" &&
                            (m.brand || m.lot || m.appliedDate) && (
                              <p className="mt-0.5 text-[11px] text-sage">
                                {m.brand ? `Marca: ${m.brand}` : ""}
                                {m.brand && m.lot ? " · " : ""}
                                {m.lot ? `Lote: ${m.lot}` : ""}
                                {(m.brand || m.lot) && m.appliedDate
                                  ? " · "
                                  : ""}
                                {m.appliedDate
                                  ? `Aplicada: ${formatDateCL(m.appliedDate)}`
                                  : ""}
                              </p>
                            )}
                        </div>
                        <span className="ml-auto shrink-0 rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-sage">
                          {formatDateCL(m.dueDate)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeMilestone(m.id)}
                        aria-label={`Quitar ${m.title}`}
                        className="mt-0.5 text-[#A83A1E] hover:opacity-70"
                      >
                        <Trash size={15} weight="duotone" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Información extra ubicada al final */}
            <label className="mt-5 flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-sage">
                Información extra (motivo, dirección, referencia de llegada)
              </span>
              <textarea
                value={form.extraInfo ?? ""}
                onChange={(e) =>
                  setForm({ ...form, extraInfo: e.target.value })
                }
                rows={2}
                className={field}
                placeholder="Motivo inicial, dirección, referencias de la cita…"
              />
            </label>

            {error && (
              <p className="mt-4 rounded-xl bg-coral/12 px-4 py-2.5 text-[14px] font-medium text-[#A83A1E]">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full px-5 py-2.5 text-[15px] font-semibold text-sage hover:text-brand"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-full bg-brand px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-soft"
              >
                {editing ? "Guardar cambios" : "Registrar paciente"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}