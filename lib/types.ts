export type AppointmentStatus =
  | "pendiente"
  | "confirmada"
  | "realizada"
  | "cancelada";

export type Species = "perro" | "gato" | "otro";

export type SupplyCategory =
  | "medicamento"
  | "vacuna"
  | "insumo"
  | "material de curación"
  | "antiparasitario"
  | "alimento";

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
  note?: string;
}

export interface Comuna {
  id: string;
  name: string;
  fee: number;
}

export interface DayConfig {
  weekday: number; // 0 = domingo … 6 = sábado
  label: string;
  enabled: boolean;
  open: string;
  close: string;
  slot: 30 | 45 | 60;
}

export interface BlockedDate {
  date: string; // YYYY-MM-DD
  reason: string;
}

export interface ContactConfig {
  whatsapp: string; // 9 dígitos, ej 961234567
  email: string;
  instagram: string;
  city: string;
}

export interface NewsItem {
  id: string;
  date: string; // ej: "Diciembre 2026" o "2026-12-28"
  title: string;
  summary: string;
  link?: string;
}

export interface Settings {
  days: DayConfig[];
  blockedDates: BlockedDate[];
  services: Service[];
  comunas: Comuna[];
  contact: ContactConfig;
  news?: NewsItem[];
}

export interface ExtraPet {
  pet: string;
  species: Species;
  breed?: string;
  age?: string;
  reason?: string;
}

export interface Appointment {
  id: string;
  code: string;
  owner: string;
  phone: string;
  email: string;
  pet: string;
  species: Species;
  breed: string;
  age: string;
  reason: string;
  address: string;
  comuna: string;
  unit: string;
  reference: string;
  mapLink: string;
  serviceId: string;
  serviceName: string;
  /** Alias corto usado por las vistas del panel. */
  service: string;
  notes: string;
  price: number;
  fee: number;
  total: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: AppointmentStatus;
  createdAt: string;
  /** Cantidad de horas que bloquea la cita (ej: 2 = 1 h atención + 1 h traslado). */
  durationHours?: number;
  /** Mascotas adicionales atendidas en la misma visita. */
  additionalPets?: ExtraPet[];
  calendarEventId?: string;
}

export interface ClinicalRecord {
  id: string;
  date: string;
  owner: string;
  pet: string;
  species: Species;
  weight: string;
  reason: string;
  diagnosis: string;
  treatment: string;
  indications: string;
  nextVisit: string;
  vet: string;
}

export interface Supply {
  id: string;
  name: string;
  category: SupplyCategory;
  stock: number;
  unit: string;
  minStock: number;
  price: number;
  expires: string;
  supplier: string;
}

export interface CaseItem {
  id: string;
  title: string;
  comuna: string;
  kind: string;
  description: string;
  date: string;
  emoji: string;
  tone: string;
}

export interface Testimonial {
  id: string;
  name: string;
  comuna: string;
  pet: string;
  quote: string;
  initials: string;
  tone: string;
}

export const SUPPLY_CATEGORIES: SupplyCategory[] = [
  "medicamento",
  "vacuna",
  "insumo",
  "material de curación",
  "antiparasitario",
  "alimento",
];

export const WEEKDAY_LABELS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export const DEFAULT_SERVICES: Service[] = [
  {
    id: "consulta",
    name: "Consulta general a domicilio",
    description:
      "Examen físico completo, revisión de piel, oídos, mucosas y signos vitales, con plan de tratamiento por escrito.",
    price: 25000,
    icon: "stethoscope",
  },
  {
    id: "control",
    name: "Control y seguimiento",
    description:
      "Revisión de evolución de un tratamiento o post-operatorio ya indicado, con ajuste de dosis si corresponde.",
    price: 18000,
    icon: "heartbeat",
  },
  {
    id: "vacunacion",
    name: "Vacunación",
    description:
      "Aplicación de vacunas y refuerzos con carnet sanitario actualizado. El valor de la vacuna se informa antes.",
    price: 22000,
    icon: "syringe",
    note: "Valor de la vacuna se informa antes de aplicar",
  },
  {
    id: "desparasitacion",
    name: "Desparasitación",
    description:
      "Desparasitación interna y/o externa según peso y estilo de vida. Incluye pesaje y registro.",
    price: 15000,
    icon: "bug",
    note: "Antiparasitario se cobra según producto",
  },
  {
    id: "curacion",
    name: "Curación de heridas",
    description:
      "Limpieza, antisepsia, sutura simple si corresponde y vendaje con material estéril desechable.",
    price: 20000,
    icon: "bandage",
  },
  {
    id: "muestras",
    name: "Toma de muestras y exámenes",
    description:
      "Extracción de sangre, orina o raspado cutáneo para derivar a laboratorio. Resultados en 24–48 h.",
    price: 28000,
    icon: "testtube",
    note: "Valor del examen de laboratorio se informa antes",
  },
  {
    id: "nutricion",
    name: "Control de peso y nutrición",
    description:
      "Pesaje, condición corporal y plan alimentario con porciones diarias según edad y actividad.",
    price: 18000,
    icon: "bowl",
  },
  {
    id: "higiene",
    name: "Higiene básica",
    description:
      "Corte de uñas, limpieza de oídos y cepillado sanitario. Ideal para pacientes mayores o nerviosos.",
    price: 12000,
    icon: "scissors",
  },
  {
    id: "eutanasia",
    name: "Eutanasia paliativa",
    description:
      "Acompañamiento en el hogar para pacientes con enfermedad avanzada. Requiere evaluación previa.",
    price: 45000,
    icon: "leaf",
    note: "Requiere evaluación previa",
  },
];

export const DEFAULT_COMUNAS: Comuna[] = [
  { id: "providencia", name: "Providencia", fee: 0 },
  { id: "nunoa", name: "Ñuñoa", fee: 0 },
  { id: "santiago", name: "Santiago Centro", fee: 0 },
  { id: "macul", name: "Macul", fee: 0 },
  { id: "sanjose", name: "San Joaquín", fee: 0 },
  { id: "sanmiguel", name: "San Miguel", fee: 0 },
  { id: "lareina", name: "La Reina", fee: 3000 },
  { id: "penalolen", name: "Peñalolén", fee: 3000 },
  { id: "lacisterna", name: "La Cisterna", fee: 3000 },
  { id: "estacioncentral", name: "Estación Central", fee: 3000 },
  { id: "independencia", name: "Independencia", fee: 3000 },
  { id: "recoleta", name: "Recoleta", fee: 3000 },
  { id: "laflorida", name: "La Florida", fee: 5000 },
  { id: "lascondes", name: "Las Condes", fee: 5000 },
  { id: "vitacura", name: "Vitacura", fee: 5000 },
  { id: "lapintana", name: "La Pintana", fee: 6000 },
  { id: "puentealto", name: "Puente Alto", fee: 6000 },
];

export const DEFAULT_DAYS: DayConfig[] = [
  { weekday: 1, label: "Lunes", enabled: true, open: "10:00", close: "19:00", slot: 60 },
  { weekday: 2, label: "Martes", enabled: true, open: "10:00", close: "19:00", slot: 60 },
  { weekday: 3, label: "Miércoles", enabled: true, open: "10:00", close: "19:00", slot: 60 },
  { weekday: 4, label: "Jueves", enabled: true, open: "10:00", close: "19:00", slot: 60 },
  { weekday: 5, label: "Viernes", enabled: true, open: "10:00", close: "18:00", slot: 60 },
  { weekday: 6, label: "Sábado", enabled: true, open: "10:00", close: "14:00", slot: 45 },
  { weekday: 0, label: "Domingo", enabled: false, open: "10:00", close: "13:00", slot: 60 },
];

export const DEFAULT_CONTACT: ContactConfig = {
  whatsapp: "961234567",
  email: "vetadomiciliogallardo@gmail.com",
  instagram: "vetadomicilio.cl",
  city: "Santiago, Chile",
};

export type MilestoneKind =
  | "vacuna"
  | "desparasitacion"
  | "control"
  | "examen"
  | "otro";

export interface CareMilestone {
  id: string;
  kind: MilestoneKind;
  title: string; // ej: "Vacuna séxtuple", "Pipeta antiparasitaria"
  dueDate: string; // YYYY-MM-DD
  done?: boolean;
  notes?: string;
  // Campos para el Carnet Digital de Vacunas
  appliedDate?: string; // Fecha real en que se aplicó
  brand?: string; // Ej: Nobivac DHPPi, Vanguard, Rabisin
  lot?: string; // Número de lote / serie del frasco
  stampUrl?: string; // URL opcional de la foto del sticker real
  vetName?: string; // Ej: Dra. Claudia Gallardo
}

export type Milestone = CareMilestone;

export const MILESTONE_LABEL: Record<MilestoneKind, string> = {
  vacuna: "Vacuna",
  desparasitacion: "Desparasitación",
  control: "Control",
  examen: "Examen",
  otro: "Otro",
};

export interface Patient {
  id: string;
  pet: string;
  species: Species;
  breed: string;
  age: string;
  owner: string;
  phone: string;
  notes: string;
  alerts?: string; // recordatorio o condición crónica
  weight?: string; // ej: "12.5 kg"
  extraInfo?: string;
  milestones?: CareMilestone[]; // próximas vacunas, desparasitaciones, controles, exámenes
}

export const SPECIES_LABEL: Record<Species, string> = {
  perro: "Perro",
  gato: "Gato",
  otro: "Otro",
};

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  realizada: "Realizada",
  cancelada: "Cancelada",
};

export const SERVICE_NAMES: string[] = DEFAULT_SERVICES.map((s) => s.name);

export const TIME_SLOTS: string[] = [
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
];

export const DEFAULT_SETTINGS: Settings = {
  days: DEFAULT_DAYS,
  blockedDates: [],
  services: DEFAULT_SERVICES,
  comunas: DEFAULT_COMUNAS,
  contact: DEFAULT_CONTACT,
};