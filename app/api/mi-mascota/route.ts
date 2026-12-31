import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Appointment, Patient } from "@/lib/types";

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  // Comparamos por los últimos 8 dígitos (o todos si tiene menos)
  return digits.length > 8 ? digits.slice(-8) : digits;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawPhone = searchParams.get("tel")?.trim() ?? "";
  const target = normalizePhone(rawPhone);

  if (target.length < 8) {
    return NextResponse.json(
      { ok: false, error: "Ingresa un número de teléfono válido." },
      { status: 400 }
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { ok: false, error: "Falta configuración del servidor." },
      { status: 500 }
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const [patsRes, apptsRes] = await Promise.all([
      supabaseAdmin.from("patients").select("id, data"),
      supabaseAdmin.from("appointments").select("id, data"),
    ]);
    
  if (patsRes.error || apptsRes.error) {
        return NextResponse.json(
            {
            ok: false,
            error:
                patsRes.error?.message ||
                apptsRes.error?.message ||
                "No se pudo consultar la base de datos.",
            },
            { status: 500 }
        );
        }

    const patients = (patsRes.data ?? [])
      .map((row) => row.data as Patient)
      .filter((p) => p.phone && normalizePhone(p.phone) === target)
      .map((p) => ({
        // Excluimos extraInfo y alerts (datos internos)
        id: p.id,
        pet: p.pet,
        species: p.species,
        breed: p.breed,
        age: p.age,
        weight: p.weight,
        owner: p.owner,
        phone: p.phone,
        notes: p.notes,
        milestones: p.milestones ?? [],
      }));

    const appointments = (apptsRes.data ?? [])
      .map((row) => row.data as Appointment)
      .filter((a) => a.phone && normalizePhone(a.phone) === target)
      .map((a) => ({
        id: a.id,
        code: a.code,
        pet: a.pet,
        species: a.species,
        additionalPets: a.additionalPets,
        service: a.service,
        date: a.date,
        time: a.time,
        status: a.status,
        notes: a.notes,
      }))
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

    return NextResponse.json({
      ok: true,
      patients,
      appointments,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Error inesperado al buscar la ficha." },
      { status: 500 }
    );
  }
}