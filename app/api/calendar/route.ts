import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const url = process.env.GOOGLE_SCRIPT_URL;
  if (!url) {
    return NextResponse.json(
      { ok: false, error: "Falta GOOGLE_SCRIPT_URL." },
      { status: 500 }
    );
  }

  try {
    const appointment = await req.json();
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create", ...appointment }),
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const url = process.env.GOOGLE_SCRIPT_URL;
  if (!url) {
    return NextResponse.json(
      { ok: false, error: "Falta GOOGLE_SCRIPT_URL." },
      { status: 500 }
    );
  }

  try {
    const { eventId } = await req.json();
    if (!eventId) return NextResponse.json({ ok: true });

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", eventId }),
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: String(error) },
      { status: 500 }
    );
  }
}