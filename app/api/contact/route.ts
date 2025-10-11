import { NextResponse } from "next/server";
import { z } from "zod";
import { resend } from "@/lib/resend";

const ContactSchema = z.object({
  name: z.string().min(2).max(100),
  contact: z.string().min(3).max(200),
  message: z.string().min(5).max(5000),
  website: z.string().optional(), // honeypot
});

function escapeHTML(s: string) {
  return s.replaceAll("&","&amp;").replaceAll("<","&lt;")
          .replaceAll(">","&gt;").replaceAll('"',"&quot;")
          .replaceAll("'","&#039;");
}

export async function POST(req: Request) {
  try {
    const parsed = ContactSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return NextResponse.json({ ok:false }, { status:400 });

    if (parsed.data.website && parsed.data.website.trim() !== "")
      return NextResponse.json({ ok:true }); // spam bot

    await resend.emails.send({
      to: process.env.CONTACT_TO!,
      from: process.env.CONTACT_FROM!,
      subject: `New message from ${parsed.data.name}`,
      html: `
        <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif">
          <h2>New Contact — Shiv.dev</h2>
          <p><b>Name:</b> ${escapeHTML(parsed.data.name)}</p>
          <p><b>Contact:</b> ${escapeHTML(parsed.data.contact)}</p>
          <pre style="white-space:pre-wrap;background:#0b0b0c;padding:12px;border-radius:8px;color:#f3f4f6;">
${escapeHTML(parsed.data.message)}
          </pre>
        </div>`
    });

    return NextResponse.json({ ok:true });
  } catch {
    return NextResponse.json({ ok:false }, { status:500 });
  }
}
