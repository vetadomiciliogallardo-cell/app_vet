"use client";

import { useMemo, useState } from "react";
import { Plus, PencilSimple, Trash, X } from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import { SPECIES_LABEL, type Patient, type Species } from "@/lib/types";

const EMPTY: Omit<Patient, "id"> = {
  pet: "",
  species: "perro",
  breed: "",
  age: "",
  owner: "",
  phone: "",
  notes: "",
  alerts: "",
};

export default function PatientsView({ query }: { query: string }) {
  const patients = useData((s) => s.patients);
  const savePatient = useData((s) => s.savePatient);
  const removePatient = useData((s) => s.removePatient);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState<Omit<Patient, "id">>(EMPTY);
  const [error, setError] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) =>
      q
        ? [p.pet, p.owner, p.breed, p.phone, p.alerts ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(q)
        : true
    );
  }, [patients, query]);

  const startNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setOpen(true);
  };

  const startEdit = (p: Patient) => {
    setEditing(p);
    setForm({ ...EMPTY, ...p, alerts: p.alerts ?? "" });
    setError("");
    setOpen(true);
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

  const field =
    "w-full rounded-xl border border-support bg-mint px-3.5 py-2.5 text-[15px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-sage">
          {rows.length} {rows.length === 1 ? "paciente" : "pacientes"} registrados
        </p>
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
          <table className="w-full min-w-[820px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-support text-[12px] uppercase tracking-[0.12em] text-sage">
                <th className="px-5 py-3.5 font-semibold">Mascota</th>
                <th className="px-5 py-3.5 font-semibold">Especie</th>
                <th className="px-5 py-3.5 font-semibold">Raza</th>
                <th className="px-5 py-3.5 font-semibold">Edad</th>
                <th className="px-5 py-3.5 font-semibold">Dueño</th>
                <th className="px-5 py-3.5 font-semibold">Teléfono</th>
                <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => (
                <tr
                  key={p.id}
                  className={`border-b border-support/60 last:border-0 ${
                    i % 2 === 1 ? "bg-mint" : "bg-white"
                  }`}
                >
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-ink">{p.pet}</p>
                    {p.alerts && (
                      <span className="mt-1 inline-block rounded-full bg-coral/15 px-2.5 py-0.5 text-[12px] font-semibold text-[#A83A1E]">
                        ⚠ {p.alerts}
                      </span>
                    )}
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
                  <td className="px-5 py-3.5 text-sage">{p.breed || "—"}</td>
                  <td className="px-5 py-3.5 tabular-nums text-sage">{p.age || "—"}</td>
                  <td className="px-5 py-3.5 text-ink">{p.owner}</td>
                  <td className="px-5 py-3.5 tabular-nums text-sage">{p.phone}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-2">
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
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sage">
                    No hay pacientes que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 p-4 py-10">
          <form
            onSubmit={submit}
            className="w-full max-w-[560px] rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-30px_rgba(14,90,85,0.8)]"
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
                <span className="text-[13px] font-semibold text-sage">Dueño *</span>
                <input
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                  className={field}
                  placeholder="María Fernández"
                />
              </label>
              <label className="flex flex-col gap-1.5">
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
                <span className="text-[13px] font-semibold text-sage">Notas</span>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  className={field}
                  placeholder="Alergias, tratamientos previos, observaciones…"
                />
              </label>
            </div>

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