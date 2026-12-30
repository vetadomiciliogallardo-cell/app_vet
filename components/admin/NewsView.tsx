"use client";

import { useMemo, useState } from "react";
import { Plus, PencilSimple, Trash, X, Newspaper, ArrowSquareOut } from "@phosphor-icons/react";
import { useData } from "@/lib/store";
import type { NewsItem } from "@/lib/types";

const EMPTY: Omit<NewsItem, "id"> = {
  date: "",
  title: "",
  summary: "",
  link: "",
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export default function NewsView({ query }: { query: string }) {
  const news = useData((s) => s.settings.news) ?? [];
  const updateSettings = useData((s) => s.updateSettings);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [form, setForm] = useState<Omit<NewsItem, "id">>(EMPTY);
  const [error, setError] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news.filter((n) =>
      q
        ? [n.title, n.date, n.summary, n.link ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(q)
        : true
    );
  }, [news, query]);

  const startNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setOpen(true);
  };

  const startEdit = (item: NewsItem) => {
    setEditing(item);
    setForm({
      date: item.date,
      title: item.title,
      summary: item.summary,
      link: item.link ?? "",
    });
    setError("");
    setOpen(true);
  };

  const remove = (id: string) => {
    updateSettings({ news: news.filter((n) => n.id !== id) });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date.trim() || !form.summary.trim()) {
      setError("Título, fecha y resumen son obligatorios.");
      return;
    }

    const clean: NewsItem = {
      id: editing ? editing.id : uid(),
      date: form.date.trim(),
      title: form.title.trim(),
      summary: form.summary.trim(),
      link: form.link?.trim() || "",
    };

    const next = editing
      ? news.map((n) => (n.id === editing.id ? clean : n))
      : [clean, ...news];

    updateSettings({ news: next });
    setOpen(false);
  };

  const field =
    "w-full rounded-xl border border-support bg-mint px-3.5 py-2.5 text-[15px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-sage">
          {rows.length} {rows.length === 1 ? "entrada publicada" : "entradas publicadas"}
        </p>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-soft"
        >
          <Plus size={17} weight="bold" />
          Nuevo Portafolio
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-[24px] bg-white p-10 text-center ring-1 ring-support">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-support text-brand">
            <Newspaper size={24} weight="duotone" />
          </div>
          <p className="mt-4 text-[15px] font-semibold text-ink">
            Aún no hay entradas publicadas
          </p>
          <p className="mt-1 text-[14px] text-sage">
            Haz clic en “Nuevo Portafolio” para agregar trabajos, operativos o actividades universitarias.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rows.map((n) => (
            <article
              key={n.id}
              className="flex flex-col rounded-[24px] bg-white p-6 ring-1 ring-support"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full bg-support px-3 py-1 text-[12px] font-semibold text-brand">
                  {n.date}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(n)}
                    aria-label={`Editar ${n.title}`}
                    className="grid h-9 w-9 place-items-center rounded-full bg-support text-brand transition-colors hover:bg-brand hover:text-white"
                  >
                    <PencilSimple size={17} weight="duotone" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(n.id)}
                    aria-label={`Eliminar ${n.title}`}
                    className="grid h-9 w-9 place-items-center rounded-full bg-coral/12 text-[#A83A1E] transition-colors hover:bg-coral hover:text-white"
                  >
                    <Trash size={17} weight="duotone" />
                  </button>
                </div>
              </div>

              <h3 className="mt-4 font-display text-[19px] font-bold text-ink">
                {n.title}
              </h3>
              <p className="mt-2 flex-1 text-[14px] leading-relaxed text-sage">
                {n.summary}
              </p>

              {n.link && (
                <a
                  href={n.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand hover:underline"
                >
                  Ver enlace
                  <ArrowSquareOut size={15} weight="bold" />
                </a>
              )}
            </article>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 p-4 py-10">
          <form
            onSubmit={submit}
            className="w-full max-w-[560px] rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-30px_rgba(14,90,85,0.8)]"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">
                {editing ? "Editar" : "Agregar al portafolio"}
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
                <span className="text-[13px] font-semibold text-sage">Título *</span>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={field}
                  placeholder="Ej: Operativo de vacunación comunitaria"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">Fecha *</span>
                <input
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className={field}
                  placeholder="Ej: Diciembre 2026"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">Resumen *</span>
                <textarea
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  rows={4}
                  className={field}
                  placeholder="Cuenta brevemente en qué consistió la actividad o noticia…"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-sage">
                  Enlace externo (opcional)
                </span>
                <input
                  value={form.link ?? ""}
                  onChange={(e) => setForm({ ...form, link: e.target.value })}
                  className={field}
                  placeholder="https://..."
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
                {editing ? "Guardar cambios" : "Publicar noticia"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}