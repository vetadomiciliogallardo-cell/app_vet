"use client";

import { useState } from "react";
import { X } from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import {
  SUPPLY_CATEGORIES,
  type Supply,
  type SupplyCategory,
} from "@/lib/types";

const EMPTY: Omit<Supply, "id"> = {
  name: "",
  category: "medicamento",
  stock: 0,
  unit: "cajas",
  minStock: 10,
  price: 0,
  expires: "",
  supplier: "",
};

export default function SupplyModal({
  editing,
  onClose,
}: {
  editing: Supply | null;
  onClose: () => void;
}) {
  const saveSupply = useData((s) => s.saveSupply);
  const [form, setForm] = useState<Omit<Supply, "id">>(
    editing ? { ...editing } : EMPTY
  );
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("El nombre del insumo es obligatorio.");
      return;
    }
    saveSupply(editing ? { ...form, id: editing.id } : form);
    onClose();
  };

  const field =
    "w-full rounded-xl border border-support bg-mint px-3.5 py-2.5 text-[15px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15";
  const label = "text-[13px] font-semibold text-sage";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 p-4 py-10">
      <form
        onSubmit={submit}
        className="w-full max-w-[560px] rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-30px_rgba(14,90,85,0.8)]"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">
            {editing ? "Editar insumo" : "Nuevo insumo"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-9 w-9 place-items-center rounded-full bg-mint text-sage hover:text-brand"
          >
            <X size={17} weight="bold" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={label}>Nombre del insumo *</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={field}
              placeholder="Amoxicilina 250 mg"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Categoría</span>
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as SupplyCategory })
              }
              className={field}
            >
              {SUPPLY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Unidad</span>
            <input
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className={field}
              placeholder="cajas"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Stock actual</span>
            <input
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Stock mínimo</span>
            <input
              type="number"
              min={0}
              value={form.minStock}
              onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Precio unitario ($)</span>
            <input
              type="number"
              min={0}
              step="0.1"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Fecha de vencimiento</span>
            <input
              type="date"
              value={form.expires}
              onChange={(e) => setForm({ ...form, expires: e.target.value })}
              className={field}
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
            onClick={onClose}
            className="rounded-full px-5 py-2.5 text-[15px] font-semibold text-sage hover:text-brand"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-full bg-brand px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-soft"
          >
            {editing ? "Guardar cambios" : "Agregar insumo"}
          </button>
        </div>
      </form>
    </div>
  );
}
