"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  PawPrint,
  Package,
  SquaresFour,
  MagnifyingGlass,
  SignOut,
  ArrowLeft,
  MapPin,
  Stethoscope,
  Clock,
  Newspaper,
  Calculator,
} from "@phosphor-icons/react";
import { Logo } from "@/components/Logo";
import { useData } from "@/lib/store";
import LoginScreen from "@/components/admin/LoginScreen";
import Dashboard from "@/components/admin/Dashboard";
import AppointmentsView from "@/components/admin/AppointmentsView";
import PatientsView from "@/components/admin/PatientsView";
import InventoryView from "@/components/admin/InventoryView";
import ComunasView from "@/components/admin/ComunasView";
import ServicesView from "@/components/admin/ServicesView";
import HoursView from "@/components/admin/HoursView";
import NewsView from "@/components/admin/NewsView";
import CalculatorView from "@/components/admin/CalculatorView";

type Tab =
  | "dashboard"
  | "citas"
  | "pacientes"
  | "inventario"
  | "comunas"
  | "servicios"
  | "horarios"
  | "noticias"
  | "calculadora";

const NAV: { id: Tab; label: string; Icon: typeof SquaresFour }[] = [
  { id: "dashboard", label: "Dashboard", Icon: SquaresFour },
  { id: "citas", label: "Citas", Icon: CalendarCheck },
  { id: "pacientes", label: "Pacientes", Icon: PawPrint },
  { id: "calculadora", label: "Calculadora", Icon: Calculator },
  { id: "inventario", label: "Inventario", Icon: Package },
  { id: "comunas", label: "Comunas", Icon: MapPin },
  { id: "servicios", label: "Servicios", Icon: Stethoscope },
  { id: "horarios", label: "Horarios", Icon: Clock },
  { id: "noticias", label: "Portafolio U", Icon: Newspaper },
];

const SESSION_KEY = "vetcare:session";

export default function AdminShell() {
  const hydrate = useData((s) => s.hydrate);
  const [authed, setAuthed] = useState(false);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [query, setQuery] = useState("");
  const [userName, setUserName] = useState("Dra. Claudia Gallardo");

  useEffect(() => {
    hydrate();
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") setAuthed(true);
      const savedUser = sessionStorage.getItem("vetadomicilio:user");
      if (savedUser) setUserName(savedUser);
    } catch {
      /* sin sesión */
    }
    setReady(true);
  }, [hydrate]);

  const login = () => {
    setAuthed(true);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
      const savedUser = sessionStorage.getItem("vetadomicilio:user");
      if (savedUser) setUserName(savedUser);
    } catch {
      /* ignorar */
    }
  };

  const logout = () => {
    setAuthed(false);
    try {
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem("vetadomicilio:user");
    } catch {
      /* ignorar */
    }
  };

  if (!ready) {
    return <div className="min-h-[100dvh] bg-mint" />;
  }

  if (!authed) return <LoginScreen onSuccess={login} />;

  return (
    <div className="min-h-[100dvh] bg-mint lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col gap-8 bg-brand px-5 py-6 lg:min-h-[100dvh]">
        <div className="flex items-center justify-between">
          <Logo tone="white" />
          <button
            type="button"
            onClick={logout}
            aria-label="Cerrar sesión"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-mist transition-colors hover:bg-white/20 lg:hidden"
          >
            <SignOut size={18} weight="duotone" />
          </button>
        </div>

        <nav className="flex flex-row gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {NAV.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold transition-colors ${
                  active
                    ? "bg-white text-brand"
                    : "text-mist hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={20} weight="duotone" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto hidden flex-col gap-3 lg:flex">
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-mist">
              Sesión activa
            </p>
            <p className="mt-1.5 text-[15px] font-semibold text-white">{userName}</p>
            <p className="text-[13px] text-mist/80">Administración</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-[15px] font-semibold text-mist transition-colors hover:bg-white/10 hover:text-white"
          >
            <SignOut size={18} weight="duotone" />
            Cerrar sesión
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-[15px] font-semibold text-mist transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={18} weight="duotone" />
            Ver sitio público
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-support bg-white px-6 py-4">
          <div>
            <h1 className="font-display text-[24px] font-bold leading-tight tracking-tight text-ink">
              {NAV.find((n) => n.id === tab)?.label}
            </h1>
            <p className="text-[14px] text-sage">
              Dra. Claudia Gallardo · Santiago, Chile
            </p>
          </div>
          <div className="relative w-full max-w-[320px]">
            <MagnifyingGlass
              size={18}
              weight="duotone"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sage"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar en esta sección…"
              className="w-full rounded-full border border-support bg-mint py-2.5 pl-11 pr-4 text-[15px] text-ink outline-none placeholder:text-sage/70 focus:border-brand focus:ring-2 focus:ring-brand/15"
            />
          </div>
        </header>

        <main className="flex-1 px-6 py-7">
          {tab === "dashboard" && <Dashboard onNavigate={setTab} />}
          {tab === "citas" && <AppointmentsView query={query} />}
          {tab === "pacientes" && <PatientsView query={query} />}
          {tab === "inventario" && <InventoryView query={query} />}
          {tab === "comunas" && <ComunasView query={query} />}
          {tab === "servicios" && <ServicesView query={query} />}
          {tab === "horarios" && <HoursView />}
          {tab === "noticias" && <NewsView query={query} />}
          {tab === "calculadora" && <CalculatorView />}
        </main>
      </div>
    </div>
  );
}