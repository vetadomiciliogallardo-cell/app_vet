"use client";

import { useMemo, useState } from "react";
import {
  Calculator,
  Check,
  Copy,
  Minus,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import { clp } from "@/lib/dates";

interface CustomItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export default function CalculatorView() {
  const settings = useData((s) => s.settings);
  const supplies = useData((s) => s.supplies);
  const adjustStock = useData((s) => s.adjustStock);

  const [comunaId, setComunaId] = useState("");
  const [serviceQty, setServiceQty] = useState<Record<string, number>>({});
  const [supplyQty, setSupplyQty] = useState<Record<string, number>>({});
  const [customItems, setCustomItems] = useState<CustomItem[]>([]);
  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [discount, setDiscount] = useState("");
  const [copied, setCopied] = useState(false);
  const [discounted, setDiscounted] = useState(false);

  const selectedComuna = useMemo(
    () => settings.comunas.find((c) => c.id === comunaId) ?? null,
    [settings.comunas, comunaId]
  );

  const setQty = (
    setter: React.Dispatch<React.SetStateAction<Record<string, number>>>,
    id: string,
    delta: number
  ) => {
    setter((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(customPrice.replace(/\D/g, ""));
    if (!customName.trim() || !price) return;
    setCustomItems((prev) => [
      ...prev,
      { id: uid(), name: customName.trim(), price, qty: 1 },
    ]);
    setCustomName("");
    setCustomPrice("");
  };

  const selectedServices = useMemo(
    () =>
      settings.services
        .filter((s) => (serviceQty[s.id] ?? 0) > 0)
        .map((s) => ({
          ...s,
          qty: serviceQty[s.id] ?? 0,
          subtotal: s.price * (serviceQty[s.id] ?? 0),
        })),
    [settings.services, serviceQty]
  );

  const selectedSupplies = useMemo(
    () =>
      supplies
        .filter((s) => (supplyQty[s.id] ?? 0) > 0)
        .map((s) => ({
          ...s,
          qty: supplyQty[s.id] ?? 0,
          subtotal: s.price * (supplyQty[s.id] ?? 0),
        })),
    [supplies, supplyQty]
  );

  const fee = selectedComuna?.fee ?? 0;
  const servicesTotal = selectedServices.reduce((acc, s) => acc + s.subtotal, 0);
  const suppliesTotal = selectedSupplies.reduce((acc, s) => acc + s.subtotal, 0);
  const customTotal = customItems.reduce((acc, c) => acc + c.price * c.qty, 0);
  const discountValue = Number(discount.replace(/\D/g, "")) || 0;
  const subtotal = fee + servicesTotal + suppliesTotal + customTotal;
  const total = Math.max(0, subtotal - discountValue);

  const resetAll = () => {
    setComunaId("");
    setServiceQty({});
    setSupplyQty({});
    setCustomItems([]);
    setCustomName("");
    setCustomPrice("");
    setDiscount("");
  };

  const copySummary = async () => {
    const lines: string[] = ["Resumen de atención veterinaria:"];
    if (selectedComuna) {
      lines.push(`• Traslado (${selectedComuna.name}): ${clp(fee)}`);
    }
    for (const s of selectedServices) {
      lines.push(`• ${s.name} x${s.qty}: ${clp(s.subtotal)}`);
    }
    for (const s of selectedSupplies) {
      lines.push(`• ${s.name} x${s.qty}: ${clp(s.subtotal)}`);
    }
    for (const c of customItems) {
      lines.push(`• ${c.name} x${c.qty}: ${clp(c.price * c.qty)}`);
    }
    if (discountValue > 0) {
      lines.push(`• Descuento: -${clp(discountValue)}`);
    }
    lines.push(`\nTOTAL A PAGAR: ${clp(total)}`);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* sin permiso de portapapeles */
    }
  };

  const discountSupplies = () => {
    if (selectedSupplies.length === 0) return;
    for (const s of selectedSupplies) {
      adjustStock(s.id, -s.qty);
    }
    setSupplyQty({});
    setDiscounted(true);
    window.setTimeout(() => setDiscounted(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_0.75fr] xl:items-start">
      <div className="flex flex-col gap-6">
        {/* 1. Traslado */}
        <section className="rounded-[24px] bg-white p-6 ring-1 ring-support">
          <h2 className="font-display text-[18px] font-bold text-ink">
            1. Traslado por comuna
          </h2>
          <select
            value={comunaId}
            onChange={(e) => setComunaId(e.target.value)}
            className="mt-3 w-full rounded-2xl border border-support bg-mint px-4 py-3 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          >
            <option value="">Sin traslado / no seleccionar</option>
            {settings.comunas.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.fee > 0 ? clp(c.fee) : "Sin recargo ($0)"}
              </option>
            ))}
          </select>
        </section>

        {/* 2. Servicios */}
        <section className="rounded-[24px] bg-white p-6 ring-1 ring-support">
          <h2 className="font-display text-[18px] font-bold text-ink">
            2. Servicios
          </h2>
          <div className="mt-3 divide-y divide-support/60">
            {settings.services.map((s) => {
              const qty = serviceQty[s.id] ?? 0;
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{s.name}</p>
                    <p className="text-[13px] tabular-nums text-sage">
                      {clp(s.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQty(setServiceQty, s.id, -1)}
                      className="grid h-8 w-8 place-items-center rounded-full bg-mint text-sage hover:text-brand"
                      aria-label={`Quitar ${s.name}`}
                    >
                      <Minus size={14} weight="bold" />
                    </button>
                    <span className="w-6 text-center text-[14px] font-bold tabular-nums text-ink">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(setServiceQty, s.id, 1)}
                      className="grid h-8 w-8 place-items-center rounded-full bg-support text-brand hover:bg-brand hover:text-white"
                      aria-label={`Sumar ${s.name}`}
                    >
                      <Plus size={14} weight="bold" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Insumos / Vacunas / Inyecciones */}
        <section className="rounded-[24px] bg-white p-6 ring-1 ring-support">
          <h2 className="font-display text-[18px] font-bold text-ink">
            3. Insumos, vacunas e inyecciones
          </h2>
          {supplies.length === 0 ? (
            <p className="mt-3 text-[14px] text-sage">
              No hay insumos cargados en el inventario.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-support/60">
              {supplies.map((s) => {
                const qty = supplyQty[s.id] ?? 0;
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{s.name}</p>
                      <p className="text-[13px] tabular-nums text-sage">
                        {clp(s.price)} · Stock: {s.stock}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQty(setSupplyQty, s.id, -1)}
                        className="grid h-8 w-8 place-items-center rounded-full bg-mint text-sage hover:text-brand"
                        aria-label={`Quitar ${s.name}`}
                      >
                        <Minus size={14} weight="bold" />
                      </button>
                      <span className="w-6 text-center text-[14px] font-bold tabular-nums text-ink">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(setSupplyQty, s.id, 1)}
                        className="grid h-8 w-8 place-items-center rounded-full bg-support text-brand hover:bg-brand hover:text-white"
                        aria-label={`Sumar ${s.name}`}
                      >
                        <Plus size={14} weight="bold" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 4. Ítem extra manual */}
        <section className="rounded-[24px] bg-white p-6 ring-1 ring-support">
          <h2 className="font-display text-[18px] font-bold text-ink">
            4. Agregar ítem manual
          </h2>
          <form
            onSubmit={addCustom}
            className="mt-3 flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Ej: Inyección extra, examen, vendaje…"
              className="flex-1 rounded-2xl border border-support bg-mint px-4 py-2.5 text-[14px] outline-none focus:border-brand"
            />
            <input
              value={customPrice}
              onChange={(e) => setCustomPrice(e.target.value)}
              placeholder="Valor (ej: 8000)"
              inputMode="numeric"
              className="w-full rounded-2xl border border-support bg-mint px-4 py-2.5 text-[14px] outline-none focus:border-brand sm:w-40"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-brand-soft"
            >
              <Plus size={16} weight="bold" />
              Sumar
            </button>
          </form>

          {customItems.length > 0 && (
            <div className="mt-4 divide-y divide-support/60">
              {customItems.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-ink">{c.name}</p>
                    <p className="text-[13px] tabular-nums text-sage">
                      {clp(c.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomItems((prev) =>
                          prev.filter((item) => item.id !== c.id)
                        )
                      }
                      className="grid h-8 w-8 place-items-center rounded-full bg-coral/12 text-[#A83A1E] hover:bg-coral hover:text-white"
                      aria-label={`Eliminar ${c.name}`}
                    >
                      <Trash size={15} weight="duotone" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Resumen fijo a la derecha */}
      <aside className="rounded-[28px] bg-brand p-6 text-white xl:sticky xl:top-6">
        <div className="flex items-center gap-2.5">
          <Calculator size={24} weight="duotone" className="text-mist" />
          <h2 className="font-display text-[22px] font-bold">Total a cobrar</h2>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 text-[14px]">
          {selectedComuna && (
            <div className="flex justify-between gap-2 text-mist">
              <span>Traslado ({selectedComuna.name})</span>
              <span className="tabular-nums font-semibold text-white">
                {clp(fee)}
              </span>
            </div>
          )}
          {selectedServices.map((s) => (
            <div key={s.id} className="flex justify-between gap-2 text-mist">
              <span>
                {s.name} x{s.qty}
              </span>
              <span className="tabular-nums font-semibold text-white">
                {clp(s.subtotal)}
              </span>
            </div>
          ))}
          {selectedSupplies.map((s) => (
            <div key={s.id} className="flex justify-between gap-2 text-mist">
              <span>
                {s.name} x{s.qty}
              </span>
              <span className="tabular-nums font-semibold text-white">
                {clp(s.subtotal)}
              </span>
            </div>
          ))}
          {customItems.map((c) => (
            <div key={c.id} className="flex justify-between gap-2 text-mist">
              <span>
                {c.name} x{c.qty}
              </span>
              <span className="tabular-nums font-semibold text-white">
                {clp(c.price * c.qty)}
              </span>
            </div>
          ))}

          {!selectedComuna &&
            selectedServices.length === 0 &&
            selectedSupplies.length === 0 &&
            customItems.length === 0 && (
              <p className="py-3 text-mist/80">
                Selecciona traslado, servicios o insumos para calcular el total.
              </p>
            )}
        </div>

        <div className="mt-5 border-t border-white/15 pt-4">
          <label className="flex items-center justify-between gap-3 text-[14px] text-mist">
            <span>Descuento ($)</span>
            <input
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="0"
              inputMode="numeric"
              className="w-28 rounded-xl bg-white/10 px-3 py-1.5 text-right font-semibold tabular-nums text-white outline-none placeholder:text-mist/50 focus:ring-2 focus:ring-white/30"
            />
          </label>
        </div>

        <div className="mt-5 flex items-baseline justify-between border-t border-white/15 pt-4">
          <span className="text-[14px] uppercase tracking-[0.12em] text-mist">
            Total
          </span>
          <span className="font-display text-[32px] font-bold tabular-nums">
            {clp(total)}
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={copySummary}
            disabled={total === 0 && !selectedComuna}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-brand transition-colors hover:bg-mist disabled:opacity-50"
          >
            {copied ? <Check size={18} weight="bold" /> : <Copy size={18} />}
            {copied ? "Resumen copiado" : "Copiar detalle para WhatsApp"}
          </button>

          <button
            type="button"
            onClick={discountSupplies}
            disabled={selectedSupplies.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-coral px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-50"
          >
            {discounted ? (
              <>
                <Check size={18} weight="bold" />
                Insumos descontados
              </>
            ) : (
              "Descontar insumos del inventario"
            )}
          </button>

          <button
            type="button"
            onClick={resetAll}
            className="w-full rounded-full bg-white/10 px-5 py-2.5 text-[14px] font-semibold text-mist hover:bg-white/20 hover:text-white"
          >
            Limpiar calculadora
          </button>
        </div>
      </aside>
    </div>
  );
}