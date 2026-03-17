import { NextRequest, NextResponse } from "next/server";
import { SignJWT, importPKCS8 } from "jose";

interface BookingPayload {
  service: string;
  barberName: string;
  clientName: string;
  clientPhone: string;
  date: string;
  time: string;
  duration: number;
}

async function getAccessToken(): Promise<string> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const keyRaw = process.env.GOOGLE_PRIVATE_KEY || "";
  const key = keyRaw.replace(/\\n/g, "\n");

  if (!email || !key) throw new Error("Missing Google credentials in .env.local");

  const privateKey = await importPKCS8(key, "RS256");

  const now = Math.floor(Date.now() / 1000);

  const jwt = await new SignJWT({
    iss: email,
    scope: "https://www.googleapis.com/auth/calendar",
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now,
  })
    .setProtectedHeader({ alg: "RS256" })
    .sign(privateKey);

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Token error: ${err}`);
  }

  const data = await res.json();
  return data.access_token;
}

export async function POST(req: NextRequest) {
  const calendarId = process.env.GOOGLE_CALENDAR_ID;

  if (!calendarId || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL) {
    console.warn("Google Calendar not configured — skipping");
    return NextResponse.json({ ok: true, calendar: false });
  }

  try {
    const body: BookingPayload = await req.json();
    const { service, barberName, clientName, clientPhone, date, time, duration } = body;

    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);

    const startDt = new Date(year, month - 1, day, hour, minute);
    const endDt = new Date(startDt.getTime() + duration * 60000);

    const pad = (n: number) => String(n).padStart(2, "0");
    const toLocal = (d: Date) =>
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;

    const token = await getAccessToken();

    const event = {
      summary: `✂️ ${service} — ${clientName}`,
      description: `Client: ${clientName}\nPhone: ${clientPhone}\nService: ${service}\nBarber: ${barberName}`,
      start: { dateTime: toLocal(startDt), timeZone: "Asia/Phnom_Penh" },
      end:   { dateTime: toLocal(endDt),   timeZone: "Asia/Phnom_Penh" },
      colorId: "5",
    };

    const calRes = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
      }
    );

    if (!calRes.ok) {
      const err = await calRes.text();
      console.error("Calendar API error:", err);
      return NextResponse.json({ ok: true, calendar: false, error: err });
    }

    const created = await calRes.json();
    console.log("✅ Calendar event created:", created.id);
    return NextResponse.json({ ok: true, calendar: true, eventId: created.id });

  } catch (err) {
    console.error("Calendar route error:", err);
    return NextResponse.json({ ok: true, calendar: false });
  }
}
