"use client";

import { create } from "zustand";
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

const KEY = "vetadomicilio:data:v1";
const AUTH_KEY = "vetadomicilio:auth:v1";

export const DEMO_USER = "admin";
export const DEMO_PASS = "vet2026";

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
  hydrate: () => void;
  login: (user: string, pass: string) => boolean;
  logout: () => void;

  addAppointment: (
    input: Omit<Appointment, "id" | "code" | "createdAt" | "status">
  ) => Appointment;
  setAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  removeAppointment: (id: string) => void;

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
  updateAppointment: (id: string, patch: Partial<Appointment>) => void;
}

function persist(data: Data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* almacenamiento no disponible */
  }
}

export const useStore = create<Store>((set, get) => ({
  ...seedData(),
  hydrated: false,
  authed: false,

  hydrate: () => {
    if (get().hydrated) return;
    let data = seedData();
    let authed = false;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Data>;
        data = {
          appointments: parsed.appointments ?? data.appointments,
          records: parsed.records ?? data.records,
          supplies: parsed.supplies ?? data.supplies,
          patients: parsed.patients ?? data.patients,
          settings: {
            ...data.settings,
            ...(parsed.settings ?? {}),
            contact: {
              ...data.settings.contact,
              ...(parsed.settings?.contact ?? {}),
            },
          },
        };
      }
      authed = window.localStorage.getItem(AUTH_KEY) === "1";
    } catch {
      /* datos corruptos: se usa la semilla */
    }
    set({ ...data, authed, hydrated: true });
  },

  login: (user, pass) => {
    const ok = user.trim() === DEMO_USER && pass === DEMO_PASS;
    if (ok) {
      try {
        window.localStorage.setItem(AUTH_KEY, "1");
      } catch {
        /* noop */
      }
      set({ authed: true });
    }
    return ok;
  },

  logout: () => {
    try {
      window.localStorage.removeItem(AUTH_KEY);
    } catch {
      /* noop */
    }
    set({ authed: false });
  },

  addAppointment: (input) => {
    const state = get();
    const nextNumber =
      2040 +
      state.appointments.length +
      1 +
      Math.floor(Math.random() * 3);
    const appt: Appointment = {
      ...input,
      id: uid(),
      code: `VD-${nextNumber}`,
      status: "pendiente",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const appointments = [appt, ...state.appointments];
    set({ appointments });
    persist({
      appointments,
      records: state.records,
      supplies: state.supplies,
      patients: state.patients,
      settings: state.settings,
    });
    return appt;
  },

  setAppointmentStatus: (id, status) => {
    const state = get();
    const appointments = state.appointments.map((a) =>
      a.id === id ? { ...a, status } : a
    );
    set({ appointments });
    persist({
      appointments,
      records: state.records,
      supplies: state.supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  removeAppointment: (id) => {
    const state = get();
    const appointments = state.appointments.filter((a) => a.id !== id);
    set({ appointments });
    persist({
      appointments,
      records: state.records,
      supplies: state.supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },
  updateAppointment: (id, patch) => {
    const state = get();
    const appointments = state.appointments.map((a) =>
      a.id === id ? { ...a, ...patch } : a
    );
    set({ appointments });
    persist({
      appointments,
      records: state.records,
      supplies: state.supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  addRecord: (input) => {
    const state = get();
    const records = [{ ...input, id: uid() }, ...state.records];
    set({ records });
    persist({
      appointments: state.appointments,
      records,
      supplies: state.supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  removeRecord: (id) => {
    const state = get();
    const records = state.records.filter((r) => r.id !== id);
    set({ records });
    persist({
      appointments: state.appointments,
      records,
      supplies: state.supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  addSupply: (input) => {
    const state = get();
    const supplies = [{ ...input, id: uid() }, ...state.supplies];
    set({ supplies });
    persist({
      appointments: state.appointments,
      records: state.records,
      supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  updateSupply: (id, patch) => {
    const state = get();
    const supplies = state.supplies.map((s) =>
      s.id === id ? { ...s, ...patch } : s
    );
    set({ supplies });
    persist({
      appointments: state.appointments,
      records: state.records,
      supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  removeSupply: (id) => {
    const state = get();
    const supplies = state.supplies.filter((s) => s.id !== id);
    set({ supplies });
    persist({
      appointments: state.appointments,
      records: state.records,
      supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  adjustStock: (id, delta) => {
    const state = get();
    const supplies = state.supplies.map((s) =>
      s.id === id ? { ...s, stock: Math.max(0, s.stock + delta) } : s
    );
    set({ supplies });
    persist({
      appointments: state.appointments,
      records: state.records,
      supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  saveSupply: (input) => {
    const state = get();
    const supplies = input.id
      ? state.supplies.map((s) =>
          s.id === input.id ? { ...s, ...input, id: s.id } : s
        )
      : [{ ...input, id: uid() }, ...state.supplies];
    set({ supplies });
    persist({
      appointments: state.appointments,
      records: state.records,
      supplies,
      patients: state.patients,
      settings: state.settings,
    });
  },

  savePatient: (input) => {
    const state = get();
    const patients = input.id
      ? state.patients.map((p) =>
          p.id === input.id ? { ...p, ...input, id: p.id } : p
        )
      : [{ ...input, id: uid() }, ...state.patients];
    set({ patients });
    persist({
      appointments: state.appointments,
      records: state.records,
      supplies: state.supplies,
      patients,
      settings: state.settings,
    });
  },

  removePatient: (id) => {
    const state = get();
    const patients = state.patients.filter((p) => p.id !== id);
    set({ patients });
    persist({
      appointments: state.appointments,
      records: state.records,
      supplies: state.supplies,
      patients,
      settings: state.settings,
    });
  },

  updateSettings: (patch) => {    const state = get();
    const settings = { ...state.settings, ...patch };
    set({ settings });
    persist({
      appointments: state.appointments,
      records: state.records,
      supplies: state.supplies,
      patients: state.patients,
      settings,
    });
  },

  resetDemo: () => {
    const data = seedData();
    set({ ...data });
    persist(data);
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
