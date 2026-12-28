"use client";

import { useMemo, useState } from "react";
import { Plus, PencilSimple, Trash, X, MapPin } from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import { clp } from "@/lib/dates";
import type { Comuna } from "@/lib/types";

const EMPTY: Omit<Comuna, "id"> = {
  name: "",
  fee: 0,
};

export default function ComunasView({ query }: { query: string }) {
  const settings = useData((s) => s.settings);
  const updateSettings = useData((s) => s.updateSettings);
  const comunas = settings.comunas ?? [];

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Comuna | null>(null);
  const [form, setForm] = useState<Omit<Comuna, "id">>(EMPTY);
  const [error, setError] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return comunas.filter((c) => (q ? c.name.toLowerCase().includes(q) : true));
  }, [comunas, query]);

  const startNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setOpen(true);
  };

  const startEdit = (c: Comuna) => {
    setEditing(c);
    setForm({ name: c.name, fee: c.fee });
    setError("");
    setOpen(true);
  };

  const saveComunas = (next: Comuna[]) => {
    updateSettings({ comunas: next });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("El nombre de la comuna es obligatorio.");
      return;
    }
    const feeValue = Math.max(0, Number(form.fee) || 0);

    if (editing) {
      saveComunas(
        comunas.map((c) =>
          c.id === editing.id ? { ...c, name: form.name.trim(), fee: feeValue } : c
        )
      );
    } else {
      const id = form.name
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || `comuna-${Date.now()}`;

      saveComunas([...comunas, { id, name: form.name.trim(), fee: feeValue }]);
    }
    setOpen(false);
  };

  const removeComuna = (id: string) => {
    saveComunas(comunas.filter((c) => c.id !== id));
  };

  const field =
    "w-full rounded-xl border border-support bg-mint px-3.5 py-2.5 text-[15px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-sage">
          {rows.length} {rows.length === 1 ? "comuna" : "comunas"} configuradas
        </p>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-soft"
        >
          <Plus size={17} weight="bold" />
          Nueva comuna
        </button>
      </div>

      <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-support">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-support text-[12px] uppercase tracking-[0.12em] text-sage">
                <th className="px-5 py-3.5 font-semibold">Comuna</th>
                <th className="px-5 py-3.5 font-semibold">Cobertura</th>
                <th className="px-5 py-3.5 font-semibold">Recargo traslado</th>
                <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => (
                <tr
                  key={c.id}
                  className={`border-b border-support/60 last:border-0 ${
                    i % 2 === 1 ? "bg-mint" : "bg-white"
                  }`}
                >
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-2 font-semibold text-ink">
                      <MapPin size={16} weight="duotone" className="text-brand" />
                      {c.name}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-3 py-1 text-[13px] font-semibold ${
                        c.fee === 0
                          ? "bg-support text-brand"
                          : "bg-coral/12 text-[#A83A1E]"
                      }`}
                    >
                      {c.fee === 0 ? "Base" : "Extendida"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums text-ink">
                    {c.fee === 0 ? "$0 (Sin recargo)" : `+${clp(c.fee)}`}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        aria-label={`Editar ${c.name}`}
                        className="grid h-9 w-9 place-items-center rounded-full bg-support text-brand transition-colors hover:bg-brand hover:text-white"
                      >
                        <PencilSimple size={17} weight="duotone" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeComuna(c.id)}
                        aria-label={`Eliminar ${c.name}`}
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
                    No hay comunas que coincidan con la búsqueda.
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
            className="w-full max-w-[460px] rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-30px_rgba(14,90,85,0.8)]"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">
                {editing ? "Editar comuna" : "Nueva comuna"}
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

            <div className="mt-5 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">
                  Nombre de la comuna *
                </span>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={field}
                  placeholder="Ej: Ñuñoa"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">
                  Precio de traslado (CLP)
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={form.fee}
                  onChange={(e) =>
                    setForm({ ...form, fee: Number(e.target.value) })
                  }
                  className={field}
                  placeholder="0"
                />
                <span className="text-[12px] text-sage">
                  Usa 0 si la comuna no tiene recargo adicional.
                </span>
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
                {editing ? "Guardar cambios" : "Agregar comuna"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}