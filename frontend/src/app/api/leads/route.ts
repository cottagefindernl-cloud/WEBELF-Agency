import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import fs from 'fs'
import path from 'path'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, phone, plan, business, addons, monthlyTotal } = body

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email required' }, { status: 400 })
    }

    const lead = {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      name, email, phone, plan, business,
      addons: addons || [],
      monthlyTotal: monthlyTotal || 9.50,
    }

    // ── 1. Save lead to JSON file (simple storage) ──
    // In production: replace with a database (Supabase, PlanetScale, etc.)
    try {
      const leadsPath = path.join(process.cwd(), 'leads.json')
      let leads = []
      if (fs.existsSync(leadsPath)) {
        leads = JSON.parse(fs.readFileSync(leadsPath, 'utf-8'))
      }
      leads.push(lead)
      fs.writeFileSync(leadsPath, JSON.stringify(leads, null, 2))
    } catch (fileErr) {
      console.error('Could not save lead to file:', fileErr)
    }

    // ── 2. Send email notification ──
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        })

        const addonsList = addons?.length > 0
          ? addons.map((a: string) => `• ${a}`).join('\n')
          : '• Geen add-ons geselecteerd'

        await transporter.sendMail({
          from: `"WEB ELF" <${process.env.SMTP_USER}>`,
          to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
          subject: `✦ Nieuwe aanvraag van ${name}`,
          text: `
Nieuwe WEB ELF aanvraag!

Naam:     ${name}
Email:    ${email}
WhatsApp: ${phone || 'Niet opgegeven'}
Plan:     ${plan || 'Niet geselecteerd'}
Bedrijf:  ${business || 'Niet opgegeven'}

Add-ons:
${addonsList}

Maandelijks totaal: €${monthlyTotal}

---
Ontvangen op: ${new Date().toLocaleString('nl-NL')}
          `.trim(),
          html: `
<div style="font-family:sans-serif;max-width:500px;padding:24px;border:1px solid #e8e2d8;border-radius:12px;">
  <h2 style="color:#0f0e0c;font-size:22px;margin-bottom:4px;">✦ Nieuwe aanvraag</h2>
  <p style="color:#9a9088;font-size:13px;margin-bottom:24px;">${new Date().toLocaleString('nl-NL')}</p>
  
  <table style="width:100%;border-collapse:collapse;font-size:14px;">
    <tr><td style="padding:8px 0;color:#9a9088;width:120px;">Naam</td><td style="padding:8px 0;font-weight:600;">${name}</td></tr>
    <tr><td style="padding:8px 0;color:#9a9088;">Email</td><td style="padding:8px 0;"><a href="mailto:${email}">${email}</a></td></tr>
    <tr><td style="padding:8px 0;color:#9a9088;">WhatsApp</td><td style="padding:8px 0;">${phone || '—'}</td></tr>
    <tr><td style="padding:8px 0;color:#9a9088;">Plan</td><td style="padding:8px 0;">${plan || '—'}</td></tr>
    <tr><td style="padding:8px 0;color:#9a9088;">Bedrijf</td><td style="padding:8px 0;">${business || '—'}</td></tr>
  </table>

  <div style="margin-top:20px;padding:16px;background:#faf8f4;border-radius:8px;">
    <div style="font-size:12px;color:#9a9088;margin-bottom:8px;text-transform:uppercase;letter-spacing:1px;">Add-ons</div>
    ${addons?.length > 0 ? addons.map((a: string) => `<div style="font-size:14px;margin-bottom:4px;">• ${a}</div>`).join('') : '<div style="font-size:14px;color:#9a9088;">Geen add-ons</div>'}
  </div>

  <div style="margin-top:16px;padding:16px;background:#0f0e0c;border-radius:8px;display:flex;align-items:center;justify-content:space-between;">
    <span style="color:rgba(255,255,255,.5);font-size:13px;">Maandelijks totaal</span>
    <span style="color:#00d670;font-size:22px;font-weight:700;">€${monthlyTotal}/mnd</span>
  </div>
</div>
          `,
        })
      } catch (mailErr) {
        console.error('Could not send email:', mailErr)
        // Don't fail the whole request if email fails
      }
    }

    // ── 3. Optional: Forward to webhook (Zapier/Make) ──
    if (process.env.WEBHOOK_URL) {
      try {
        await fetch(process.env.WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lead),
        })
      } catch (webhookErr) {
        console.error('Webhook failed:', webhookErr)
      }
    }

    return NextResponse.json({ success: true, id: lead.id })

  } catch (err) {
    console.error('Lead API error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
