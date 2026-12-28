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

const AUTH_KEY = "vetadomicilio:auth:v1";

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
  hydrate: () => Promise<void>;
  login: (user: string, pass: string) => boolean;
  logout: () => void;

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

// Funciones auxiliares para sincronizar con Supabase
async function upsertRow(table: string, id: string, data: unknown) {
  await supabase.from(table).upsert({ id, data });
}

async function deleteRow(table: string, id: string) {
  await supabase.from(table).delete().eq("id", id);
}

export const useStore = create<Store>((set, get) => ({
  ...seedData(),
  hydrated: false,
  authed: false,

  hydrate: async () => {
    if (get().hydrated) return;

    let authed = false;
    if (typeof window !== "undefined") {
      try {
        authed = window.localStorage.getItem(AUTH_KEY) === "1";
      } catch {
        /* noop */
      }
    }

    const fallback = seedData();

    try {
      const [apptsRes, recsRes, supsRes, patsRes, settRes] = await Promise.all([
        supabase.from("appointments").select("id, data").order("created_at", { ascending: false }),
        supabase.from("clinical_records").select("id, data").order("created_at", { ascending: false }),
        supabase.from("supplies").select("id, data").order("created_at", { ascending: false }),
        supabase.from("patients").select("id, data").order("created_at", { ascending: false }),
        supabase.from("app_settings").select("data").eq("id", "default").maybeSingle(),
      ]);

      const appointments =
        apptsRes.data && apptsRes.data.length > 0
          ? apptsRes.data.map((row) => row.data as Appointment)
          : fallback.appointments;

      const records =
        recsRes.data && recsRes.data.length > 0
          ? recsRes.data.map((row) => row.data as ClinicalRecord)
          : fallback.records;

      const supplies =
        supsRes.data && supsRes.data.length > 0
          ? supsRes.data.map((row) => row.data as Supply)
          : fallback.supplies;

      const patients =
        patsRes.data && patsRes.data.length > 0
          ? patsRes.data.map((row) => row.data as Patient)
          : fallback.patients;

      const remoteSettings = settRes.data?.data as Partial<Settings> | undefined;
      const settings: Settings = {
        ...fallback.settings,
        ...(remoteSettings ?? {}),
        contact: {
          ...fallback.settings.contact,
          ...(remoteSettings?.contact ?? {}),
        },
      };

      // Si las tablas están vacías en Supabase, cargamos la semilla inicial una sola vez
      if (!apptsRes.error && apptsRes.data?.length === 0) {
        supabase.from("appointments").upsert(
          fallback.appointments.map((a) => ({ id: a.id, data: a }))
        );
      }
      if (!recsRes.error && recsRes.data?.length === 0) {
        supabase.from("clinical_records").upsert(
          fallback.records.map((r) => ({ id: r.id, data: r }))
        );
      }
      if (!supsRes.error && supsRes.data?.length === 0) {
        supabase.from("supplies").upsert(
          fallback.supplies.map((s) => ({ id: s.id, data: s }))
        );
      }
      if (!patsRes.error && patsRes.data?.length === 0) {
        supabase.from("patients").upsert(
          fallback.patients.map((p) => ({ id: p.id, data: p }))
        );
      }
      if (!settRes.error && !settRes.data) {
        supabase.from("app_settings").upsert({ id: "default", data: settings });
      }

      set({
        appointments,
        records,
        supplies,
        patients,
        settings,
        authed,
        hydrated: true,
      });
    } catch {
      // Si falla la red, no bloqueamos la app
      set({ ...fallback, authed, hydrated: true });
    }
  },

  login: () => {
    try {
      window.localStorage.setItem(AUTH_KEY, "1");
    } catch {
      /* noop */
    }
    set({ authed: true });
    return true;
  },

  logout: () => {
    try {
      window.localStorage.removeItem(AUTH_KEY);
      window.sessionStorage.removeItem("vetadomicilio:user");
    } catch {
      /* noop */
    }
    set({ authed: false });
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

/** Alias de `useStore` usado por las vistas del panel. */
export const useData = useStore;

export type StockState = "ok" | "bajo" | "agotado";

export function stockState(supply: Supply): StockState {
  if (supply.stock <= 0) return "agotado";
  if (supply.stock <= supply.minStock) return "bajo";
  return "ok";
}