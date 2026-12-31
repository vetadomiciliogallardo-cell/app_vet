"use client";

import { create } from "zustand";
import { supabase } from "./supabase";
import type {
  Appointment,
  AppointmentStatus,
  ClinicalRecord,
  Patient,
  Settings,
  Supply,
} from "./types";
import { DEFAULT_SETTINGS } from "./types";
import {
  SEED_APPOINTMENTS,
  SEED_PATIENTS,
  SEED_RECORDS,
  SEED_SUPPLIES,
} from "./seed";

interface Data {
  appointments: Appointment[];
  records: ClinicalRecord[];
  supplies: Supply[];
  patients: Patient[];
  settings: Settings;
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function seedData(): Data {
  return {
    appointments: SEED_APPOINTMENTS.map((a) => ({ ...a })),
    records: SEED_RECORDS.map((r) => ({ ...r })),
    supplies: SEED_SUPPLIES.map((s) => ({ ...s })),
    patients: SEED_PATIENTS.map((p) => ({ ...p })),
    settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
  };
}

interface Store extends Data {
  hydrated: boolean;
  authed: boolean;
  hydrate: (force?: boolean) => Promise<void>;
  login: (
    email: string,
    pass: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;

  addAppointment: (
    input: Omit<Appointment, "id" | "code" | "createdAt" | "status">
  ) => Appointment;
  setAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  removeAppointment: (id: string) => void;
  updateAppointment: (id: string, patch: Partial<Appointment>) => void;

  addRecord: (input: Omit<ClinicalRecord, "id">) => void;
  removeRecord: (id: string) => void;

  addSupply: (input: Omit<Supply, "id">) => void;
  updateSupply: (id: string, patch: Partial<Supply>) => void;
  removeSupply: (id: string) => void;
  adjustStock: (id: string, delta: number) => void;
  saveSupply: (input: Omit<Supply, "id"> & { id?: string }) => void;

  savePatient: (input: Omit<Patient, "id"> & { id?: string }) => void;
  removePatient: (id: string) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  resetDemo: () => void;
}

async function upsertRow(table: string, id: string, data: unknown) {
  await supabase.from(table).upsert({ id, data });
}

async function deleteRow(table: string, id: string) {
  await supabase.from(table).delete().eq("id", id);
}

function saveDisplayName(user: {
  email?: string;
  user_metadata?: { display_name?: string; full_name?: string };
}) {
  const displayName =
    user.user_metadata?.display_name ||
    user.user_metadata?.full_name ||
    user.email ||
    "Administración";

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem("vetadomicilio:user", displayName);
    } catch {
      /* noop */
    }
  }
}

export const useStore = create<Store>((set, get) => ({
  appointments: [],
  records: [],
  supplies: [],
  patients: [],
  settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
  hydrated: false,
  authed: false,

  hydrate: async (force = false) => {
    if (get().hydrated && !force) return;

    const fallback = seedData();

    try {
      // 1. Verificar si existe una sesión real en Supabase Auth
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;
      const authed = !!user;

      if (user) {
        saveDisplayName(user);
      }

      // 2. Cargar siempre la configuración pública (servicios, comunas, horarios)
      const settRes = await supabase
        .from("app_settings")
        .select("data")
        .eq("id", "default")
        .maybeSingle();

      const remoteSettings = settRes.data?.data as Partial<Settings> | undefined;
      const settings: Settings = {
        ...fallback.settings,
        ...(remoteSettings ?? {}),
        contact: {
          ...fallback.settings.contact,
          ...(remoteSettings?.contact ?? {}),
        },
      };

      // 3. Si NO hay sesión, no descargamos datos privados
      if (!authed) {
        set({
          appointments: [],
          records: [],
          supplies: [],
          patients: [],
          settings,
          authed: false,
          hydrated: true,
        });
        return;
      }

      // 4. Si hay sesión de admin, cargamos las tablas privadas
      const [apptsRes, recsRes, supsRes, patsRes] = await Promise.all([
        supabase
          .from("appointments")
          .select("id, data")
          .order("created_at", { ascending: false }),
        supabase
          .from("clinical_records")
          .select("id, data")
          .order("created_at", { ascending: false }),
        supabase
          .from("supplies")
          .select("id, data")
          .order("created_at", { ascending: false }),
        supabase
          .from("patients")
          .select("id, data")
          .order("created_at", { ascending: false }),
      ]);

      const appointments =
        !apptsRes.error && apptsRes.data
          ? apptsRes.data.map((row) => row.data as Appointment)
          : [];

      const records =
        !recsRes.error && recsRes.data
          ? recsRes.data.map((row) => row.data as ClinicalRecord)
          : [];

      const supplies =
        !supsRes.error && supsRes.data
          ? supsRes.data.map((row) => row.data as Supply)
          : [];

      const patients =
        !patsRes.error && patsRes.data
          ? patsRes.data.map((row) => row.data as Patient)
          : [];

      set({
        appointments,
        records,
        supplies,
        patients,
        settings,
        authed: true,
        hydrated: true,
      });
    } catch {
      set({
        appointments: [],
        records: [],
        supplies: [],
        patients: [],
        settings: fallback.settings,
        authed: false,
        hydrated: true,
      });
    }
  },

  login: async (email, pass) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: pass,
    });

    if (error || !data.session) {
      return {
        ok: false,
        error: "Correo o contraseña incorrectos.",
      };
    }

    saveDisplayName(data.session.user);

    set({ authed: true });
    // Recargar el store ahora que el usuario está autenticado
    await get().hydrate(true);
    return { ok: true };
  },

  logout: async () => {
    await supabase.auth.signOut();
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem("vetadomicilio:user");
      } catch {
        /* noop */
      }
    }
    set({
      authed: false,
      appointments: [],
      records: [],
      supplies: [],
      patients: [],
    });
  },

  addAppointment: (input) => {
    const state = get();
    const nextNumber =
      2040 + state.appointments.length + 1 + Math.floor(Math.random() * 3);
    const appt: Appointment = {
      ...input,
      id: uid(),
      code: `VD-${nextNumber}`,
      status: "pendiente",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const appointments = [appt, ...state.appointments];
    set({ appointments });
    void upsertRow("appointments", appt.id, appt);
    return appt;
  },

  setAppointmentStatus: (id, status) => {
    const state = get();
    let updated: Appointment | undefined;
    const appointments = state.appointments.map((a) => {
      if (a.id === id) {
        updated = { ...a, status };
        return updated;
      }
      return a;
    });
    set({ appointments });
    if (updated) void upsertRow("appointments", id, updated);
  },

  removeAppointment: (id) => {
    const state = get();
    set({ appointments: state.appointments.filter((a) => a.id !== id) });
    void deleteRow("appointments", id);
  },

  updateAppointment: (id, patch) => {
    const state = get();
    let updated: Appointment | undefined;
    const appointments = state.appointments.map((a) => {
      if (a.id === id) {
        updated = { ...a, ...patch };
        return updated;
      }
      return a;
    });
    set({ appointments });
    if (updated) void upsertRow("appointments", id, updated);
  },

  addRecord: (input) => {
    const state = get();
    const rec: ClinicalRecord = { ...input, id: uid() };
    set({ records: [rec, ...state.records] });
    void upsertRow("clinical_records", rec.id, rec);
  },

  removeRecord: (id) => {
    const state = get();
    set({ records: state.records.filter((r) => r.id !== id) });
    void deleteRow("clinical_records", id);
  },

  addSupply: (input) => {
    const state = get();
    const sup: Supply = { ...input, id: uid() };
    set({ supplies: [sup, ...state.supplies] });
    void upsertRow("supplies", sup.id, sup);
  },

  updateSupply: (id, patch) => {
    const state = get();
    let updated: Supply | undefined;
    const supplies = state.supplies.map((s) => {
      if (s.id === id) {
        updated = { ...s, ...patch };
        return updated;
      }
      return s;
    });
    set({ supplies });
    if (updated) void upsertRow("supplies", id, updated);
  },

  removeSupply: (id) => {
    const state = get();
    set({ supplies: state.supplies.filter((s) => s.id !== id) });
    void deleteRow("supplies", id);
  },

  adjustStock: (id, delta) => {
    const state = get();
    let updated: Supply | undefined;
    const supplies = state.supplies.map((s) => {
      if (s.id === id) {
        updated = { ...s, stock: Math.max(0, s.stock + delta) };
        return updated;
      }
      return s;
    });
    set({ supplies });
    if (updated) void upsertRow("supplies", id, updated);
  },

  saveSupply: (input) => {
    const state = get();
    const id = input.id || uid();
    const sup: Supply = { ...input, id };
    const supplies = input.id
      ? state.supplies.map((s) => (s.id === id ? sup : s))
      : [sup, ...state.supplies];
    set({ supplies });
    void upsertRow("supplies", id, sup);
  },

  savePatient: (input) => {
    const state = get();
    const id = input.id || uid();
    const pat: Patient = { ...input, id };
    const patients = input.id
      ? state.patients.map((p) => (p.id === id ? pat : p))
      : [pat, ...state.patients];
    set({ patients });
    void upsertRow("patients", id, pat);
  },

  removePatient: (id) => {
    const state = get();
    set({ patients: state.patients.filter((p) => p.id !== id) });
    void deleteRow("patients", id);
  },

  updateSettings: (patch) => {
    const state = get();
    const settings = { ...state.settings, ...patch };
    set({ settings });
    void upsertRow("app_settings", "default", settings);
  },

  resetDemo: () => {
    const data = seedData();
    set({ ...data });
    void supabase.from("appointments").upsert(
      data.appointments.map((a) => ({ id: a.id, data: a }))
    );
    void supabase.from("clinical_records").upsert(
      data.records.map((r) => ({ id: r.id, data: r }))
    );
    void supabase.from("supplies").upsert(
      data.supplies.map((s) => ({ id: s.id, data: s }))
    );
    void supabase.from("patients").upsert(
      data.patients.map((p) => ({ id: p.id, data: p }))
    );
    void upsertRow("app_settings", "default", data.settings);
  },
}));

export const useData = useStore;

export type StockState = "ok" | "bajo" | "agotado";

export function stockState(supply: Supply): StockState {
  if (supply.stock <= 0) return "agotado";
  if (supply.stock <= supply.minStock) return "bajo";
  return "ok";
}