'use client'

import { useEffect, useRef, useState } from 'react'

const ADDONS = [
  { id: 'whatsapp', icon: '💬', name: 'WhatsApp Knop', desc: 'Bezoekers klikken direct door naar jouw WhatsApp. Meer leads, lagere drempel.', price: 12 },
  { id: 'voice',    icon: '🎙️', name: 'AI Voice Agent', desc: 'Een slimme AI-assistent die 24/7 vragen van bezoekers beantwoordt via spraak.', price: 39 },
  { id: 'chat',     icon: '🤖', name: 'AI Chat Widget', desc: 'Chatbot op je website die vragen beantwoordt en afspraken inplant — automatisch.', price: 19 },
  { id: 'booking',  icon: '📅', name: 'Online Afspraken', desc: 'Klanten boeken direct een afspraak via je site. Gekoppeld aan Google Agenda.', price: 12 },
  { id: 'seo',      icon: '📈', name: 'Maandelijkse SEO', desc: 'Wij optimaliseren je site elke maand voor Google. Hogere positie, meer verkeer.', price: 29 },
  { id: 'reviews',  icon: '⭐', name: 'Google Reviews Feed', desc: 'Jouw Google-beoordelingen automatisch zichtbaar op je website.', price: 9 },
  { id: 'analytics',icon: '📊', name: 'Analytics Dashboard', desc: 'Zie hoeveel bezoekers je hebt en welke pagina\'s het beste scoren.', price: 8 },
  { id: 'email',    icon: '📧', name: 'E-mail Marketing', desc: 'Verzamel e-mailadressen en stuur campagnes of nieuwsbrieven.', price: 18 },
  { id: 'popup',    icon: '🎯', name: 'Lead Pop-up', desc: 'Slim pop-up dat bezoekers op het juiste moment een aanbod toont.', price: 7 },
]

const BASE_HOSTING = 9.50

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>({})
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', plan: '', business: '' })

  // Sparkle cursor
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', resize)

    type Particle = { x: number; y: number; vx: number; vy: number; life: number; decay: number; size: number; color: string; char: string }
    const particles: Particle[] = []
    const colors = ['#00d670', '#c8a84b', '#ffffff', '#2aa866']
    const chars = ['✦', '·', '✧', '*']

    const spawn = (x: number, y: number) => {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 2.5,
        vy: (Math.random() - 0.5) * 2.5 - 1.5,
        life: 1,
        decay: 0.025 + Math.random() * 0.03,
        size: 8 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        char: chars[Math.floor(Math.random() * chars.length)],
      })
    }

    const onMove = (e: MouseEvent) => { if (Math.random() > 0.55) spawn(e.clientX, e.clientY) }
    document.addEventListener('mousemove', onMove)

    let raf: number
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.life -= p.decay
        if (p.life <= 0) { particles.splice(i, 1); continue }
        ctx.globalAlpha = p.life * 0.8
        ctx.fillStyle = p.color
        ctx.font = `${p.size}px serif`
        ctx.fillText(p.char, p.x, p.y)
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.removeEventListener('resize', resize)
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Scroll reveal
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in') }),
      { threshold: 0.08 }
    )
    document.querySelectorAll('.sr').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  const toggleAddon = (id: string, price: number) => {
    setSelectedAddons(prev => {
      const next = { ...prev }
      if (next[id]) delete next[id]
      else next[id] = price
      return next
    })
  }

  const addonTotal = Object.values(selectedAddons).reduce((s, p) => s + p, 0)
  const monthlyTotal = BASE_HOSTING + addonTotal
  const hasAddons = Object.keys(selectedAddons).length > 0

  const openModal = (plan = '') => {
    setSelectedPlan(plan)
    setForm(f => ({ ...f, plan }))
    setModalOpen(true)
    setSubmitted(false)
    document.body.style.overflow = 'hidden'
  }
  const closeModal = () => {
    setModalOpen(false)
    document.body.style.overflow = ''
  }

  const handleSubmit = async () => {
    if (!form.name || !form.email) { alert('Vul je naam en e-mailadres in.'); return }
    setSubmitting(true)
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, addons: Object.keys(selectedAddons), monthlyTotal }),
      })
    } catch (_) {}
    setSubmitting(false)
    setSubmitted(true)
  }

  const toggleFaq = (e: React.MouseEvent<HTMLDivElement>) => {
    const item = (e.currentTarget as HTMLElement).parentElement
    if (!item) return
    const open = item.classList.contains('open')
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'))
    if (!open) item.classList.add('open')
  }

  return (
    <>
      <canvas ref={canvasRef} id="sparkle-canvas" />

      {/* NAV */}
      <nav>
        <a href="#" className="logo">
          <div className="logo-mark">✦</div>
          WEB <span className="g">&nbsp;ELF</span>
        </a>
        <ul className="nav-mid">
          <li><a href="#hoe-het-werkt">Hoe het werkt</a></li>
          <li><a href="#prijzen">Prijzen</a></li>
          <li><a href="#add-ons">Add-ons</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ul>
        <button className="nav-cta" onClick={() => openModal()}>Bestel nu ✦</button>
      </nav>

      {/* HERO */}
      <section className="hero" id="top">
        <div className="orb orb-1" /><div className="orb orb-2" /><div className="orb orb-3" />
        <div className="orb orb-4" /><div className="orb orb-5" />
        <div className="hero-rune rune-l">✦ · ✦ · ✦ · ✦ · ✦ · ✦ · ✦</div>
        <div className="hero-rune rune-r">✦ · ✦ · ✦ · ✦ · ✦ · ✦ · ✦</div>

        <div className="hero-eyebrow">
          <div className="pip" />
          Professionele websites voor Nederlandse ondernemers
        </div>

        <h1 className="hero-title">
          Jouw website,<br />
          <em>op maat gebouwd.</em><span className="star">✦</span><br />
          Pas live als jij akkoord geeft.
        </h1>

        <p className="hero-sub">
          Eén keer een website op maat laten bouwen. Je krijgt een persoonlijke preview-link op webelf.nl — pas als jij akkoord geeft gaat hij live op jouw domein.
        </p>

        <div className="hero-price-block">
          <div className="hpb-item active">
            <div className="hpb-amount">€49</div>
            <div className="hpb-label">eenmalig · jouw website</div>
          </div>
          <div className="hpb-plus">+</div>
          <div className="hpb-item">
            <div className="hpb-amount" style={{ color: 'var(--ink)' }}>€9,50</div>
            <div className="hpb-label">/ maand · hosting</div>
          </div>
          <div className="hpb-plus">+</div>
          <div className="hpb-item">
            <div className="hpb-amount" style={{ color: 'var(--ink)' }}>extras</div>
            <div className="hpb-label">naar keuze</div>
          </div>
        </div>

        <div className="hero-actions">
          <button className="btn-magic" onClick={() => openModal()}>
            <span>✦ Begin nu voor €49</span>
          </button>
          <a href="#hoe-het-werkt" className="btn-ghost">Hoe het werkt →</a>
        </div>

        <div className="hero-trust">
          <div className="trust-item">Geen contract</div>
          <div className="trust-item">Preview via webelf.nl</div>
          <div className="trust-item">Maandelijks opzegbaar</div>
          <div className="trust-item">SSL &amp; hosting inbegrepen</div>
        </div>
      </section>

      {/* RUNE STRIP */}
      <div className="rune-strip">
        <div className="rune-scroll">
          {[...Array(2)].map((_, i) => (
            <div key={i} style={{ display: 'contents' }}>
              {['Professioneel ontwerp','Preview via webelf.nl','SEO-klaar','WhatsApp updates','Mobiel geoptimaliseerd','Eigen domeinnaam','Geen verborgen kosten','Maandelijks opzegbaar'].map(t => (
                <div key={t+i} className="rune-scroll-item"><span className="sym">✦</span>{t}</div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section className="how-section" id="hoe-het-werkt">
        <div className="wrap">
          <div className="how-head sr">
            <div className="section-kicker">Hoe het werkt</div>
            <h2 className="section-title">Van aanvraag tot <em>live</em> in 4 stappen</h2>
            <p className="section-lead">Geen technische kennis nodig. Jij vertelt wat je wil, wij bouwen het.</p>
          </div>
          <div className="steps">
            {[
              { icon: '📋', title: 'Formulier invullen', desc: 'Vertel ons over je bedrijf, stijl en wensen. Duurt 5 minuten.' },
              { icon: '🧙', title: 'Wij bouwen', desc: 'Ons team bouwt jouw website op maat. Snel en professioneel.' },
              { icon: '🔍', title: 'Preview op webelf.nl', desc: 'Je krijgt een eigen preview-link op naam.webelf.nl. Feedback? We passen aan.' },
              { icon: '🚀', title: 'Jij geeft akkoord', desc: 'Tevreden? Dan gaat de site live op jouw eigen domein. Pas als jij het zegt.' },
            ].map((step, i) => (
              <div key={i} className="step sr" style={{ transitionDelay: `${i * 0.1}s` }}>
                <div className="step-bubble">
                  {step.icon}
                  <div className="step-n">{i + 1}</div>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="pricing-section" id="prijzen">
        <div className="wrap">
          <div className="pricing-head sr">
            <div className="section-kicker">Transparante prijzen</div>
            <h2 className="section-title">Eén keer bouwen, <em>altijd online</em></h2>
            <p className="section-lead">Betaal eenmalig €49 voor jouw website op maat. Kies daarna het hostingplan dat bij je past.</p>
          </div>

          <div className="deal-bar sr">
            <div className="deal-col">
              <div className="d-price"><span className="d-sup">€</span>49</div>
              <div className="d-label">Eenmalig</div>
              <div className="d-desc">Website op maat</div>
            </div>
            <div className="deal-plus">+</div>
            <div className="deal-col">
              <div className="d-price"><span className="d-sup">€</span>9,50</div>
              <div className="d-label">Per maand</div>
              <div className="d-desc">Hosting + SSL</div>
            </div>
            <div className="deal-plus">=</div>
            <div className="deal-col">
              <div className="d-price" style={{ fontSize: 36 }}>Online</div>
              <div className="d-label">Op jouw domein</div>
              <div className="d-desc">Professioneel &amp; SEO-klaar</div>
            </div>
            <div className="deal-cta-col">
              <button className="btn-magic" onClick={() => openModal()}><span>✦ Bestel nu</span></button>
            </div>
          </div>

          <div className="pkg-grid sr">
            {[
              {
                icon: '🌱', name: 'Starter', price: '9,50', period: 'per maand · hosting',
                featured: false,
                features: [
                  { yes: true, text: '1-pagina website' },
                  { yes: true, text: 'SSL & hosting' },
                  { yes: true, text: 'Eigen domein koppelen' },
                  { yes: true, text: 'Mobiel geoptimaliseerd' },
                  { yes: true, text: '2 updates per maand' },
                  { yes: false, text: 'WhatsApp updates' },
                  { yes: false, text: 'Analytics' },
                ],
                btnClass: 'btn-pkg-outline', btnText: 'Kies Starter',
              },
              {
                icon: '🌿', name: 'Growth', price: '24,50', period: 'per maand · hosting + beheer',
                featured: true, badge: 'Meest gekozen',
                features: [
                  { yes: true, text: '5-pagina website' },
                  { yes: true, text: 'SSL & hosting' },
                  { yes: true, text: 'Eigen domein koppelen' },
                  { yes: true, text: 'Mobiel geoptimaliseerd' },
                  { yes: true, text: 'Onbeperkte updates' },
                  { yes: true, text: 'WhatsApp updates (AI)' },
                  { yes: false, text: 'Analytics dashboard' },
                ],
                btnClass: 'btn-pkg-green', btnText: 'Kies Growth ✦',
              },
              {
                icon: '🌳', name: 'Legend', price: '49,50', period: 'per maand · alles inbegrepen',
                featured: false,
                features: [
                  { yes: true, text: 'Onbeperkte pagina\'s' },
                  { yes: true, text: 'SSL & hosting' },
                  { yes: true, text: 'Eigen domein koppelen' },
                  { yes: true, text: 'Mobiel geoptimaliseerd' },
                  { yes: true, text: 'Onbeperkte updates' },
                  { yes: true, text: 'WhatsApp updates (AI)' },
                  { yes: true, text: 'Analytics dashboard' },
                ],
                btnClass: 'btn-pkg-outline', btnText: 'Kies Legend',
              },
            ].map((pkg) => (
              <div key={pkg.name} className={`pkg${pkg.featured ? ' featured' : ''}`}>
                {pkg.badge && <div className="pkg-badge">{pkg.badge}</div>}
                <div className="pkg-icon">{pkg.icon}</div>
                <div className="pkg-name">{pkg.name}</div>
                <div className="pkg-price"><sup>€</sup>{pkg.price}</div>
                <div className="pkg-period">{pkg.period}</div>
                <div className="pkg-setup">✦ + €49 eenmalig</div>
                <div className="pkg-divider" />
                <ul className="pkg-features">
                  {pkg.features.map((f) => (
                    <li key={f.text} className={f.yes ? '' : 'no'}>
                      <div className={`feat-dot${f.yes ? '' : ' x'}`}>{f.yes ? '✓' : '–'}</div>
                      {f.text}
                    </li>
                  ))}
                </ul>
                <button className={`btn-pkg ${pkg.btnClass}`} onClick={() => openModal(pkg.name)}>{pkg.btnText}</button>
              </div>
            ))}
          </div>

          <p className="sr" style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-dim)', marginTop: 28 }}>
            ✦ Alle plannen zijn maandelijks opzegbaar &nbsp;·&nbsp; Geen jaarcontract &nbsp;·&nbsp; Geen verborgen kosten
          </p>
        </div>
      </section>

      {/* ADD-ONS */}
      <section className="addons-section" id="add-ons">
        <div className="wrap">
          <div className="addons-head sr">
            <div className="section-kicker">Add-ons</div>
            <h2 className="section-title">Maak je website <em>magischer</em></h2>
            <p className="section-lead">Klik wat je nodig hebt. Je maandelijks totaal wordt automatisch berekend.</p>
          </div>
          <div className="addons-grid" id="addons-grid">
            {ADDONS.map((a, i) => (
              <div
                key={a.id}
                className={`addon sr${selectedAddons[a.id] ? ' on' : ''}`}
                style={{ transitionDelay: `${i * 0.05}s` }}
                onClick={() => toggleAddon(a.id, a.price)}
              >
                <span className="addon-em">{a.icon}</span>
                <div className="addon-nm">{a.name}</div>
                <div className="addon-ds">{a.desc}</div>
                <div className="addon-pr">+ €{a.price} <small>/ maand</small></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STICKY BAR */}
      <div className={`sticky-bar${hasAddons ? ' show' : ''}`}>
        <div>
          <div className="sb-eyebrow">Jouw selectie</div>
          <div className="sb-total">€{monthlyTotal.toFixed(2).replace('.', ',')} <small>/ maand</small></div>
          <div className="sb-breakdown">
            {['Hosting', ...Object.keys(selectedAddons).map(id => ADDONS.find(a => a.id === id)?.name || '')].join(' · ')}
          </div>
        </div>
        <button className="btn-magic" onClick={() => openModal()}><span>✦ Bestel dit pakket</span></button>
      </div>

      {/* TESTIMONIALS */}
      <section className="proof-section">
        <div className="wrap">
          <div className="proof-head sr">
            <div className="section-kicker">Ervaringen</div>
            <h2 className="section-title">Ze hadden het <em>eerder</em> moeten doen</h2>
          </div>
          <div className="proof-grid">
            {[
              { init: 'K', name: 'Karin M.', role: 'Huidtherapeut · Den Haag', text: 'Ik dacht dat een goede website duur of ingewikkeld moest zijn. Binnen geen tijd stond hij live en mijn klanten vragen er voortdurend naar.' },
              { init: 'F', name: 'Fatima B.', role: 'Personal trainer · Rotterdam', text: 'De AI chat widget was de beste beslissing. Ik krijg nu afspraken ingeboekt terwijl ik slaap. Echt waar.' },
              { init: 'R', name: 'Remy V.', role: 'Freelance fotograaf · Amsterdam', text: '€49 voor een professionele website die er uitziet alsof het €2.000 heeft gekost. WEB ELF heeft echt magie in handen.' },
            ].map((t, i) => (
              <div key={i} className="proof-card sr" style={{ transitionDelay: `${i * 0.1}s` }}>
                <div className="proof-stars">{[...Array(5)].map((_, j) => <div key={j} className="proof-star" />)}</div>
                <p className="proof-text">&ldquo;{t.text}&rdquo;</p>
                <div className="proof-author">
                  <div className="proof-av">{t.init}</div>
                  <div>
                    <div className="proof-name">{t.name}</div>
                    <div className="proof-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-section" id="faq">
        <div className="faq-inner">
          <div className="faq-head sr">
            <div className="section-kicker">FAQ</div>
            <h2 className="section-title">Alles wat je <em>wil weten</em></h2>
          </div>
          {[
            { q: 'Hoe snel is mijn website klaar?', a: 'Na ontvangst van je ingevuld formulier gaan we direct aan de slag. Je krijgt een preview-link op naam.webelf.nl zodra de site klaar is. Feedback? We passen aan. Pas als jij akkoord geeft gaat de site live op jouw eigen domein.' },
            { q: 'Wat houdt de eenmalige €49 in?', a: 'Dit is de bouwprijs voor jouw website op maat: professioneel ontwerp, mobiele optimalisatie, SEO-basis en koppeling aan je domein. De hosting (€9,50/mnd) is apart, zodat jij altijd de controle houdt.' },
            { q: 'Kan ik maandelijks opzeggen?', a: 'Ja. Geen jaarcontracten, geen boetes. Je kunt je abonnement altijd per einde van de maand opzeggen. Je website-bestanden zijn altijd van jou.' },
            { q: 'Heb ik al een domeinnaam nodig?', a: 'Nee. Als je nog geen domein hebt, helpen wij je met registreren. Heb je er al één? Dan koppelen we die gratis voor je aan de website.' },
            { q: 'Hoe werkt de WhatsApp AI-update?', a: 'Je stuurt ons een berichtje — "verander mijn openingstijden" of een nieuwe foto. Onze AI-agent verwerkt het en de wijziging staat binnen 24 uur live. Beschikbaar in Growth en Legend.' },
            { q: 'Kan ik later upgraden of add-ons toevoegen?', a: 'Ja, altijd. Upgrade je hostingplan of voeg add-ons toe wanneer je maar wilt. Het verschil wordt verrekend in je volgende factuurperiode.' },
          ].map((item) => (
            <div key={item.q} className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>{item.q} <span className="faq-ic">+</span></div>
              <div className="faq-ans"><p>{item.a}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="final-section">
        <div className="final-rune final-rune-l">✦</div>
        <div className="final-rune final-rune-r">✦</div>
        <div className="final-inner">
          <span className="final-glyph">✦</span>
          <h2 className="final-title">Klaar om online<br /><em>te laten zien</em> wie je bent?</h2>
          <p className="final-sub">Eén keer €49. Dan altijd online. Jouw klanten wachten al.</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-magic" onClick={() => openModal()} style={{ fontSize: 17, padding: '17px 40px' }}>
              <span>✦ Begin nu voor €49</span>
            </button>
          </div>
          <p style={{ marginTop: 18, fontSize: 13, color: 'rgba(255,255,255,.3)' }}>
            Geen contract &nbsp;·&nbsp; Preview via webelf.nl &nbsp;·&nbsp; Gratis gesprek
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-logo">WEB <span className="g">ELF</span> ✦</div>
        <div className="footer-links">
          <a href="#hoe-het-werkt">Hoe het werkt</a>
          <a href="#prijzen">Prijzen</a>
          <a href="#add-ons">Add-ons</a>
          <a href="#faq">FAQ</a>
          <a href="/privacy">Privacybeleid</a>
          <a href="/voorwaarden">Algemene Voorwaarden</a>
        </div>
        <div className="footer-copy">© 2025 WEB ELF · Nederland &amp; België</div>
      </footer>

      {/* MODAL */}
      {modalOpen && (
        <div className="modal-bg open" onClick={(e) => { if ((e.target as HTMLElement).classList.contains('modal-bg')) closeModal() }}>
          <div className="modal-box">
            <button className="modal-close" onClick={closeModal}>✕</button>
            {!submitted ? (
              <>
                <span className="modal-elf">✦</span>
                <h3>Jouw website bestellen</h3>
                <p className="msub">Laat je gegevens achter. We nemen contact op voor een gratis gesprek.</p>
                <div className="fg">
                  <label>Naam</label>
                  <input type="text" placeholder="Jouw naam" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="fg">
                  <label>E-mailadres</label>
                  <input type="email" placeholder="jij@bedrijf.nl" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="fg">
                  <label>WhatsApp nummer</label>
                  <input type="tel" placeholder="+31 6 12345678" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
                <div className="fg">
                  <label>Hostingplan</label>
                  <select value={form.plan} onChange={e => setForm(f => ({ ...f, plan: e.target.value }))}>
                    <option value="">Kies een plan...</option>
                    <option value="Starter">Starter — €9,50/mnd</option>
                    <option value="Growth">Growth — €24,50/mnd ✦ Populair</option>
                    <option value="Legend">Legend — €49,50/mnd</option>
                  </select>
                </div>
                <button className="modal-submit" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? 'Bezig...' : 'Verstuur aanvraag ✦'}
                </button>
                <p className="modal-note">🔒 Geen spam. Alleen contact over jouw website.</p>
              </>
            ) : (
              <div className="modal-win" style={{ display: 'block' }}>
                <div className="win-icon">✦</div>
                <h3>Aanvraag ontvangen!</h3>
                <p>We nemen binnen <strong>24 uur</strong> contact op via WhatsApp of e-mail.<br />Welkom bij WEB ELF! 🧙</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
