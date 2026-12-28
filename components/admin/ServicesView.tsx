"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  PencilSimple,
  Trash,
  X,
  Info,
  Stethoscope,
} from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import { clp } from "@/lib/dates";
import type { Service } from "@/lib/types";

const EMPTY: Omit<Service, "id"> = {
  name: "",
  description: "",
  price: 0,
  icon: "stethoscope",
  note: "",
};

const ICON_OPTIONS = [
  { value: "stethoscope", label: "Estetoscopio (Consulta)" },
  { value: "heart", label: "Corazón (Control)" },
  { value: "syringe", label: "Jeringa (Vacuna)" },
  { value: "bug", label: "Bicho (Desparasitación)" },
  { value: "bandaids", label: "Parche (Curación)" },
  { value: "flask", label: "Tubo (Muestras / Exámenes)" },
  { value: "scales", label: "Balanza (Peso / Nutrición)" },
  { value: "scissors", label: "Tijera (Higiene)" },
  { value: "leaf", label: "Hoja (Paliativo)" },
];

export default function ServicesView({ query }: { query: string }) {
  const settings = useData((s) => s.settings);
  const updateSettings = useData((s) => s.updateSettings);
  const services: Service[] = settings.services ?? [];

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<Omit<Service, "id">>(EMPTY);
  const [hasWarning, setHasWarning] = useState(false);
  const [error, setError] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) =>
      q
        ? [s.name, s.description, s.note ?? ""].join(" ").toLowerCase().includes(q)
        : true
    );
  }, [services, query]);

  const startNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setHasWarning(false);
    setError("");
    setOpen(true);
  };

  const startEdit = (s: Service) => {
    setEditing(s);
    setForm({
      name: s.name,
      description: s.description,
      price: s.price,
      icon: s.icon ?? "stethoscope",
      note: s.note ?? "",
    });
    setHasWarning(Boolean(s.note && s.note.trim().length > 0));
    setError("");
    setOpen(true);
  };

  const saveServices = (next: Service[]) => {
    updateSettings({ services: next });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("El nombre del servicio es obligatorio.");
      return;
    }

    const payload: Omit<Service, "id"> = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      price: Math.max(0, Number(form.price) || 0),
      note: hasWarning ? (form.note ?? "").trim() : "",
    };

    if (editing) {
      saveServices(
        services.map((s) =>
          s.id === editing.id ? { ...s, ...payload } : s
        )
      );
    } else {
      const id =
        form.name
          .trim()
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || `srv-${Date.now()}`;

      saveServices([...services, { id, ...payload }]);
    }
    setOpen(false);
  };

  const removeService = (id: string) => {
    saveServices(services.filter((s) => s.id !== id));
  };

  const field =
    "w-full rounded-xl border border-support bg-mint px-3.5 py-2.5 text-[15px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-sage">
          {rows.length} {rows.length === 1 ? "servicio" : "servicios"} configurados
        </p>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-soft"
        >
          <Plus size={17} weight="bold" />
          Nuevo servicio
        </button>
      </div>

      <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-support">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-support text-[12px] uppercase tracking-[0.12em] text-sage">
                <th className="px-5 py-3.5 font-semibold">Servicio</th>
                <th className="px-5 py-3.5 font-semibold">Advertencia</th>
                <th className="px-5 py-3.5 font-semibold">Precio</th>
                <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s, i) => (
                <tr
                  key={s.id}
                  className={`border-b border-support/60 last:border-0 ${
                    i % 2 === 1 ? "bg-mint" : "bg-white"
                  }`}
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand text-white">
                        <Stethoscope size={16} weight="duotone" />
                      </span>
                      <div>
                        <p className="font-semibold text-ink">{s.name}</p>
                        <p className="mt-0.5 max-w-[42ch] text-[13px] text-sage">
                          {s.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    {s.note ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5ECD7] px-2.5 py-1 text-[12px] font-medium text-[#7A5416]">
                        <Info size={14} weight="fill" />
                        {s.note}
                      </span>
                    ) : (
                      <span className="text-[13px] text-sage/70">Sin advertencia</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums text-ink">
                    {clp(s.price)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(s)}
                        aria-label={`Editar ${s.name}`}
                        className="grid h-9 w-9 place-items-center rounded-full bg-support text-brand transition-colors hover:bg-brand hover:text-white"
                      >
                        <PencilSimple size={17} weight="duotone" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeService(s.id)}
                        aria-label={`Eliminar ${s.name}`}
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
                  <td colSpan={4} className="px-5 py-10 text-center text-sage">
                    No hay servicios que coincidan con la búsqueda.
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
            className="w-full max-w-[540px] rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-30px_rgba(14,90,85,0.8)]"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">
                {editing ? "Editar servicio" : "Nuevo servicio"}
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
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[13px] font-semibold text-sage">
                  Nombre del servicio *
                </span>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={field}
                  placeholder="Ej: Consulta general a domicilio"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">
                  Precio (CLP)
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: Number(e.target.value) })
                  }
                  className={field}
                  placeholder="25000"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">
                  Ícono
                </span>
                <select
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className={field}
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[13px] font-semibold text-sage">
                  Descripción
                </span>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                  className={field}
                  placeholder="Detalle breve de lo que incluye la atención…"
                />
              </label>

              <div className="flex flex-col gap-2 rounded-2xl border border-support bg-mint/60 p-4 sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={hasWarning}
                    onChange={(e) => {
                      setHasWarning(e.target.checked);
                      if (!e.target.checked) {
                        setForm({ ...form, note: "" });
                      }
                    }}
                    className="h-4 w-4 rounded accent-brand"
                  />
                  <span className="text-[14px] font-semibold text-ink">
                    Mostrar advertencia en la tarjeta del servicio
                  </span>
                </label>

                {hasWarning && (
                  <input
                    value={form.note ?? ""}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    className={field}
                    placeholder="Ej: Valor de la vacuna se informa antes de aplicar"
                  />
                )}
              </div>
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
                {editing ? "Guardar cambios" : "Agregar servicio"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}