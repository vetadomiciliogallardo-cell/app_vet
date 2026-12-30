import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return NextResponse.json(
      { ok: false, error: "Faltan variables de Telegram." },
      { status: 500 }
    );
  }

  try {
    const a = await req.json();
    const extras =
      Array.isArray(a.additionalPets) && a.additionalPets.length > 0
        ? a.additionalPets.map((p: { pet: string }) => p.pet).join(", ")
        : "";

    const text = [
      "🐾 *Nueva cita agendada en VETdom*",
      `• *Código:* ${a.code}`,
      `• *Dueño:* ${a.owner} (${a.phone})`,
      `• *Mascota(s):* ${a.pet}${extras ? `, ${extras}` : ""}`,
      `• *Servicio:* ${a.service}`,
      `• *Fecha:* ${a.date} a las ${a.time}`,
      `• *Dirección:* ${a.address}, ${a.comuna}`,
      a.notes ? `• *Notas:* ${a.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ ok: false, error: err }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: String(error) },
      { status: 500 }
    );
  }
}