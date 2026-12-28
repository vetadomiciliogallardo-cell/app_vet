"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Minus,
  PencilSimple,
  Trash,
  Plus as PlusIcon,
} from "@phosphor-icons/react";
import { useData, stockState } from "@/lib/store";
import { formatDate } from "@/lib/hours";
import { SUPPLY_CATEGORIES, type Supply, type SupplyCategory } from "@/lib/types";
import SupplyModal from "@/components/admin/SupplyModal";
import { clp } from "@/lib/dates";

export default function InventoryView({ query }: { query: string }) {
  const supplies = useData((s) => s.supplies);
  const removeSupply = useData((s) => s.removeSupply);
  const adjustStock = useData((s) => s.adjustStock);

  const [category, setCategory] = useState<"todas" | SupplyCategory>("todas");
  const [modal, setModal] = useState<{ open: boolean; editing: Supply | null }>({
    open: false,
    editing: null,
  });

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return supplies
      .filter((s) => (category === "todas" ? true : s.category === category))
      .filter((s) => (q ? s.name.toLowerCase().includes(q) : true));
  }, [supplies, category, query]);

  const lowCount = supplies.filter((s) => stockState(s) !== "ok").length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory("todas")}
          className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${
            category === "todas"
              ? "bg-brand text-white"
              : "bg-white text-sage ring-1 ring-support hover:text-brand"
          }`}
        >
          Todas
        </button>
        {SUPPLY_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-2 text-[14px] font-semibold capitalize transition-colors ${
              category === c
                ? "bg-brand text-white"
                : "bg-white text-sage ring-1 ring-support hover:text-brand"
            }`}
          >
            {c}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-3 text-[14px] text-sage">
          {lowCount > 0 && (
            <span className="rounded-full bg-coral/15 px-3 py-1 text-[13px] font-semibold text-[#A83A1E]">
              {lowCount} con stock bajo
            </span>
          )}
          <button
            type="button"
            onClick={() => setModal({ open: true, editing: null })}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-soft"
          >
            <PlusIcon size={17} weight="bold" />
            Nuevo insumo
          </button>
        </span>
      </div>

      <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-support">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-support text-[12px] uppercase tracking-[0.12em] text-sage">
                <th className="px-5 py-3.5 font-semibold">Insumo</th>
                <th className="px-5 py-3.5 font-semibold">Categoría</th>
                <th className="px-5 py-3.5 font-semibold">Stock</th>
                <th className="px-5 py-3.5 font-semibold">Mínimo</th>
                <th className="px-5 py-3.5 font-semibold">Precio</th>
                <th className="px-5 py-3.5 font-semibold">Vence</th>
                <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s, i) => {
                const state = stockState(s);
                const pct = Math.min(
                  100,
                  Math.round((s.stock / Math.max(1, s.minStock * 2)) * 100)
                );
                return (
                  <tr
                    key={s.id}
                    className={`border-b border-support/60 last:border-0 ${
                      state === "agotado"
                        ? "bg-coral/10"
                        : state === "bajo"
                          ? "bg-amber-50"
                          : i % 2 === 1
                            ? "bg-mint"
                            : "bg-white"
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{s.name}</p>
                      <p className="text-[13px] text-sage">
                        {state === "agotado"
                          ? "Agotado"
                          : state === "bajo"
                            ? "Stock bajo"
                            : "Stock suficiente"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-support px-3 py-1 text-[13px] font-semibold capitalize text-brand">
                        {s.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => adjustStock(s.id, -1)}
                          aria-label={`Restar una unidad de ${s.name}`}
                          className="grid h-8 w-8 place-items-center rounded-full bg-white text-brand ring-1 ring-support transition-colors hover:bg-brand hover:text-white"
                        >
                          <Minus size={14} weight="bold" />
                        </button>
                        <span className="w-16 text-center font-semibold tabular-nums text-ink">
                          {s.stock} {s.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustStock(s.id, 1)}
                          aria-label={`Sumar una unidad de ${s.name}`}
                          className="grid h-8 w-8 place-items-center rounded-full bg-white text-brand ring-1 ring-support transition-colors hover:bg-brand hover:text-white"
                        >
                          <Plus size={14} weight="bold" />
                        </button>
                      </div>
                      <div className="mt-2 h-1.5 w-32 overflow-hidden rounded-full bg-support">
                        <span
                          style={{ width: `${pct}%` }}
                          className={`block h-full rounded-full ${
                            state === "agotado"
                              ? "bg-coral"
                              : state === "bajo"
                                ? "bg-amber-400"
                                : "bg-brand"
                          }`}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-sage">
                      {s.minStock} {s.unit}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink">
                       {clp(s.price)}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-sage">
                      {formatDate(s.expires)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setModal({ open: true, editing: s })}
                          aria-label={`Editar ${s.name}`}
                          className="grid h-9 w-9 place-items-center rounded-full bg-support text-brand transition-colors hover:bg-brand hover:text-white"
                        >
                          <PencilSimple size={17} weight="duotone" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSupply(s.id)}
                          aria-label={`Eliminar ${s.name}`}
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
                  <td colSpan={7} className="px-5 py-10 text-center text-sage">
                    No hay insumos que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal.open && (
        <SupplyModal
          editing={modal.editing}
          onClose={() => setModal({ open: false, editing: null })}
        />
      )}
    </div>
  );
}
