import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { archPath, FloralCorner, Divider, Lantern, Icon, Reveal, useAsset, useInView, Sparkle, Frame, Khatam } from './Ornaments'

/* ------------------------------------------------------------------
   Hero: cusped arch looking onto a mosque at golden hour
------------------------------------------------------------------- */
function Mosque() {
  return (
    <g>
      <rect x="96" y="380" width="6" height="90" /><path d="M94 382 h10 l-5 -14z" /><rect x="94" y="410" width="10" height="2" />
      <rect x="258" y="380" width="6" height="90" /><path d="M256 382 h10 l-5 -14z" /><rect x="256" y="410" width="10" height="2" />
      <rect x="112" y="436" width="136" height="34" />
      <rect x="150" y="398" width="60" height="40" />
      <path d="M148 400 C146 372 164 356 180 348 C196 356 214 372 212 400 Z" />
      <path d="M180 348 V334" stroke="currentColor" strokeWidth="1.2" />
      <path d="M118 436 C118 422 124 416 132 412 C140 416 146 422 146 436Z" />
      <path d="M214 436 C214 422 220 416 228 412 C236 416 242 422 242 436Z" />
    </g>
  )
}

/* ------------------------------------------------------------------
   Hero with the intro film: cinematic entrance, names written on in gold
------------------------------------------------------------------- */
const CLIP_FADE = 0.9 // seconds of crossfade between consecutive clips

function FilmHero({ w, opened }) {
  const clips = [w.introVideo, w.introVideoNext].filter(Boolean)
  const vids = useRef([])
  const media = useRef()
  const text = useRef()
  const [active, setActive] = useState(0)

  const section = useRef()

  // start loading the film a moment after first paint, so the envelope images load first
  useEffect(() => {
    const t = setTimeout(() => vids.current.forEach((v) => v && (v.preload = 'auto')), 1200)
    return () => clearTimeout(t)
  }, [])

  // play the clips as one continuous film: as one nears its end, the next fades in from its start.
  // The film pauses while scrolled out of view, so it never competes with scrolling.
  useEffect(() => {
    const v = vids.current
    if (!opened || !v[0]) return
    let cur = 0
    let switching = false
    let raf = 0
    let visible = true
    v[0].currentTime = 0
    v[0].play().catch(() => {})

    const tick = () => {
      const a = v[cur]
      if (!switching && clips.length > 1 && a.duration && a.currentTime >= a.duration - CLIP_FADE) {
        switching = true
        const next = (cur + 1) % clips.length
        const b = v[next]
        if (b.currentTime > 0.05) b.currentTime = 0
        b.play().catch(() => {})
        setActive(next)
        // once hidden, rewind the old clip so its first frame is ready for its next turn (no stale frame)
        setTimeout(() => { a.pause(); a.currentTime = 0; cur = next; switching = false }, CLIP_FADE * 1000 + 60)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return
      visible = e.isIntersecting
      if (visible) { v[cur].play().catch(() => {}); raf = requestAnimationFrame(tick) }
      else { cancelAnimationFrame(raf); v.forEach((x) => x && x.pause()) }
    }, { threshold: 0.05 })
    io.observe(section.current)

    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [opened]) // eslint-disable-line react-hooks/exhaustive-deps

  // gentle parallax: the film drifts slightly slower than the page
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight * 1.4)
        if (media.current) media.current.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)`
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section ref={section} className={`hero film ${opened ? 'in' : ''}`}>
      <div className={`film-media clip-${active}`} ref={media}>
        <div className="film-frame">
          <div className="film-reel">
            {clips.map((src, i) => (
              <video key={src} ref={(el) => (vids.current[i] = el)} className={`film-clip ${i === active ? 'on' : ''}`}
                src={src} poster={i === 0 ? w.introPoster : undefined} muted playsInline preload="metadata"
                loop={clips.length < 2} aria-hidden="true" />
            ))}
          </div>
        </div>
        {w.monogram && (
          <div className="film-mono" aria-label={`${w.monogram[0]} and ${w.monogram[1]}`}>
            <div className="fm-medal">
              <svg className="fm-ring" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="47" className="r1" />
                <circle cx="50" cy="50" r="43.5" className="r2" />
                <path d="M50 0.5 L53 3.5 L50 6.5 L47 3.5 Z" className="gem" />
                <path d="M50 93.5 L53 96.5 L50 99.5 L47 96.5 Z" className="gem" />
              </svg>
              <p className="fm-letters">
                <span className="fm-l">{w.monogram[0]}</span>
                <span className="fm-amp">&amp;</span>
                <span className="fm-l">{w.monogram[1]}</span>
              </p>
            </div>
          </div>
        )}
        <span className="film-leak l1" aria-hidden="true" />
        <span className="film-leak l2" aria-hidden="true" />
      </div>

      <div className="film-text" ref={text}>
        <p className="ft-ar" lang="ar" dir="rtl">عقد القران</p>
        <p className="ft-welcome">Welcome to the</p>
        <p className="ft-ceremony">Nikkah Ceremony</p>
        <p className="ft-of">of</p>
        <h1 className="ft-names">
          <span className="ft-name n1"><span className="gold-text">{w.groom}</span></span>
          <span className="ft-amp"><i /><b>&amp;</b><i /></span>
          <span className="ft-name n2"><span className="gold-text">{w.bride}</span></span>
        </h1>
        <svg className="ft-flourish" viewBox="0 0 240 24" aria-hidden="true">
          <path d="M4 12 C40 12 60 4 92 10 C104 12 110 16 120 12 C130 16 136 12 148 10 C180 4 200 12 236 12" />
          <path d="M120 3 L126 12 L120 21 L114 12 Z" className="fill" />
          <circle cx="98" cy="12" r="1.8" className="fill" /><circle cx="142" cy="12" r="1.8" className="fill" />
        </svg>
        <p className="ft-dua" lang="ar" dir="rtl">بَارَكَ ٱللَّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ</p>
        <p className="ft-dua-en">May Allah bless you both, shower His blessings upon you, and unite you in goodness</p>
      </div>

      <a className="ft-scroll" href="#date">
        <span>Scroll down</span>
        <i aria-hidden="true" />
      </a>
    </section>
  )
}

export function Hero(props) {
  return props.w.introVideo ? <FilmHero {...props} /> : <ArtHero {...props} />
}

// Drawn arch scene, used when no intro film is set
function ArtHero({ w, opened }) {
  const hasImg = useAsset('/hero.jpg')
  const arch = archPath({ x0: 64, x1: 296, spring: 250, apex: 84, bottom: 780, lobes: 5 })
  const outer = archPath({ x0: 46, x1: 314, spring: 250, apex: 62, bottom: 780, lobes: 5, depth: 0.12 })
  const video = useRef()

  // start the intro film exactly as the envelope reveals the page
  useEffect(() => {
    if (opened && video.current) {
      video.current.currentTime = 0
      video.current.play().catch(() => {})
    }
  }, [opened])

  return (
    <section className={`hero ${opened ? 'in' : ''} ${w.introVideo ? 'has-video' : ''}`}>
      {w.introVideo && (
        <video ref={video} className="hero-video" src={w.introVideo} poster={w.introPoster}
          muted loop playsInline preload="auto" aria-hidden="true" />
      )}
      <svg className="hero-svg" viewBox="0 0 360 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6ece2" /><stop offset="1" stopColor="#efe1cf" />
          </linearGradient>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#eadfe5" />
            <stop offset=".35" stopColor="#f5e9e1" />
            <stop offset=".6" stopColor="#fbe7c4" />
            <stop offset=".615" stopColor="#f6e9d8" />
            <stop offset="1" stopColor="#f2e3cf" />
          </linearGradient>
          <radialGradient id="sun" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#fff7dc" />
            <stop offset=".35" stopColor="#fde5ac" stopOpacity=".8" />
            <stop offset="1" stopColor="#fde5ac" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="band" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f2e6d6" /><stop offset=".5" stopColor="#fbf5ec" /><stop offset="1" stopColor="#efe2d0" />
          </linearGradient>
          <pattern id="jali" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M5 0 L10 5 L5 10 L0 5Z" fill="none" stroke="#d9bf8c" strokeWidth=".6" />
            <circle cx="5" cy="5" r="1" fill="#d9bf8c" />
          </pattern>
          <clipPath id="archClip"><path d={arch} /></clipPath>
        </defs>

        <rect width="360" height="760" fill="url(#wall)" />
        <rect x="6" y="300" width="34" height="460" fill="url(#jali)" opacity=".75" />
        <rect x="320" y="300" width="34" height="460" fill="url(#jali)" opacity=".75" />

        <g clipPath="url(#archClip)">
          <rect width="360" height="760" fill="url(#sky)" />
          <ellipse className="sun" cx="180" cy="460" rx="170" ry="110" fill="url(#sun)" />
          <g fill="#fff" opacity=".35" className="clouds">
            <ellipse cx="110" cy="392" rx="50" ry="5" /><ellipse cx="255" cy="404" rx="60" ry="5" /><ellipse cx="190" cy="380" rx="30" ry="3" />
          </g>
          <g fill="#ecdcc8" color="#ecdcc8"><Mosque /></g>
          <g fill="#ecdcc8" color="#ecdcc8" opacity=".3" transform="translate(0 940) scale(1 -1)"><Mosque /></g>
          <rect x="0" y="470" width="360" height="290" fill="#f7ecdf" opacity=".35" />
          {hasImg && <image href="/hero.jpg" x="40" y="60" width="280" height="720" preserveAspectRatio="xMidYMid slice" />}
        </g>

        {/* carved frame */}
        <path d={`${outer} ${arch}`} fillRule="evenodd" fill="url(#band)" />
        <path d={arch} fill="none" stroke="#d6bc88" strokeWidth="1.4" />
        <path d={outer} fill="none" stroke="#fff" strokeWidth="1.6" opacity=".9" />
        <path d={archPath({ x0: 56, x1: 304, spring: 250, apex: 73, bottom: 780, lobes: 5, depth: 0.16, close: false })}
          fill="none" stroke="#e2cca2" strokeWidth=".8" />
        <g fill="#f8efe3" stroke="#dcc49a" strokeWidth=".8">
          <rect x="40" y="300" width="26" height="12" rx="2" /><rect x="294" y="300" width="26" height="12" rx="2" />
          <rect x="44" y="312" width="18" height="460" /><rect x="298" y="312" width="18" height="460" />
        </g>
      </svg>

      <FloralCorner className="h-flower tl" />
      <FloralCorner className="h-flower tr" />
      <FloralCorner className="h-flower bl" />
      <FloralCorner className="h-flower br" />
      <Lantern className="h-lantern l1" chain={330} />
      <Lantern className="h-lantern l2" chain={420} />
      <Lantern className="h-lantern r1" chain={330} />
      <Lantern className="h-lantern r2" chain={420} />

      <div className="hero-text">
        <p className="h-welcome">Welcome to the</p>
        <p className="h-ceremony">Nikkah Ceremony</p>
        <Divider label="of" />
        <h1 className="h-names">
          <span className="gold-text">{w.groom}</span>
          <span className="h-amp">&amp;</span>
          <span className="gold-text">{w.bride}</span>
        </h1>
      </div>

      <a className="scroll-down" href="#date">
        <span>Scroll down</span>
        <svg viewBox="0 0 20 10" width="18" height="9"><path d="M2 2 L10 8 L18 2" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
      </a>
    </section>
  )
}

/* ------------------------------------------------------------------
   Save the date: one gold-foil card that guests scratch (or tap) to reveal
------------------------------------------------------------------- */
function drawFoil(c) {
  const ctx = c.getContext('2d')
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const W = c.offsetWidth, H = c.offsetHeight
  c.width = W * dpr; c.height = H * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  // brushed gold
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#c09449'); g.addColorStop(0.3, '#f1d896'); g.addColorStop(0.5, '#d6b064')
  g.addColorStop(0.72, '#f5e2a8'); g.addColorStop(1, '#b08440')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < W * 2; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`
    ctx.fillRect(Math.random() * W, Math.random() * H, Math.random() * 14, 0.6)
  }
  // engraved double rule
  const rule = (inset, a) => {
    ctx.strokeStyle = `rgba(120, 84, 30, ${a})`; ctx.lineWidth = 1
    ctx.strokeRect(inset + 0.5, inset + 0.5, W - inset * 2 - 1, H - inset * 2 - 1)
    ctx.strokeStyle = `rgba(255, 246, 215, ${a})`
    ctx.strokeRect(inset + 1.5, inset + 1.5, W - inset * 2 - 1, H - inset * 2 - 1)
  }
  rule(8, 0.55); rule(13, 0.35)
  // engraved lettering
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const text = (t, y, font) => {
    ctx.font = font
    ctx.fillStyle = 'rgba(255, 246, 215, .75)'; ctx.fillText(t, W / 2 + 0.8, y + 0.8)
    ctx.fillStyle = 'rgba(112, 78, 28, .75)'; ctx.fillText(t, W / 2, y)
  }
  text('Save the Date', H * 0.42, `${Math.round(H * 0.2)}px "Pinyon Script", cursive`)
  text('SCRATCH TO REVEAL', H * 0.68, `600 ${Math.round(H * 0.075)}px "Cormorant Garamond", serif`)
}

function FoilCard({ children, onReveal }) {
  const ref = useRef()
  const [done, setDone] = useState(false)
  const drawing = useRef(false)
  const moves = useRef(0)

  useEffect(() => {
    // wait for the script font so the engraved lettering renders correctly
    const paint = () => ref.current && drawFoil(ref.current)
    document.fonts ? document.fonts.load('40px "Pinyon Script"').then(paint, paint) : paint()
  }, [])

  const reveal = () => { if (!done) { setDone(true); onReveal() } }

  const scratch = (e) => {
    if (!drawing.current || done) return
    const c = ref.current
    const r = c.getBoundingClientRect()
    const ctx = c.getContext('2d')
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = '#000'
    ctx.beginPath()
    ctx.arc(e.clientX - r.left, e.clientY - r.top, 22, 0, Math.PI * 2)
    ctx.fill()
    if (++moves.current % 6 === 0) {
      const d = ctx.getImageData(0, 0, c.width, c.height).data
      let clear = 0
      for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++
      if (clear / (d.length / 64) > 0.4) reveal()
    }
  }

  return (
    <div className={`foil-card ${done ? 'done' : ''}`}>
      <div className="foil-content" aria-hidden={!done}>{children}</div>
      <canvas ref={ref}
        onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); scratch(e) }}
        onPointerMove={scratch}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)} />
      <span className="foil-shine" />
      {!done && <button type="button" className="foil-tap" onClick={reveal}>Tap to reveal</button>}
      {done && [0, 1, 2, 3, 4, 5].map((i) => <Sparkle key={i} className={`burst b${i}`} />)}
    </div>
  )
}

// Builds an .ics file so guests can save the Nikkah to their phone calendar
// Saves the Nikkah to the guest's phone calendar (.ics file created on tap; works on iPhone and Android)
function saveToCalendar(date, w) {
  const f = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') +
    'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00'
  const end = new Date(date.getTime() + 4 * 3600 * 1000)
  const where = [w.venue.name, w.venue.address || w.venue.city].filter(Boolean).join(', ').replace(/,/g, '\\,') // commas must be escaped in .ics
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nikkah Invitation//EN', 'BEGIN:VEVENT',
    `UID:nikkah-${f(date)}@invite`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(date)}`, `DTEND:${f(end)}`,
    `SUMMARY:Nikkah of ${w.groom} & ${w.bride}`,
    `LOCATION:${where}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'nikkah.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export function DateReveal({ date, w }) {
  const [shown, setShown] = useState(false)
  const weekday = date.toLocaleString('en', { weekday: 'long' })
  const month = date.toLocaleString('en', { month: 'long' })
  const time = date.toLocaleString('en', { hour: 'numeric', minute: '2-digit', hour12: true })
  return (
    <section className="section date" id="date">
      <Reveal>
        <Frame>
          <p className="title-ar" lang="ar" dir="rtl">موعد عقد القران</p>
          <h2 className="title">The Date</h2>
          <Divider />
          <p className="hint">{shown ? 'We would be honoured by your presence' : 'A little secret, just for you'}</p>
          <FoilCard onReveal={() => setShown(true)}>
            <div className="sd-row">
              <span className="sd-side">{weekday}</span>
              <span className="sd-day gold-text">{date.getDate()}</span>
              <span className="sd-side">{month}</span>
            </div>
            <p className="sd-year">{date.getFullYear()}</p>
            <p className="sd-time">at {time.toLowerCase()}</p>
          </FoilCard>
          <button type="button" className={`btn ghost reveal-btn ${shown ? 'show' : ''}`} onClick={() => saveToCalendar(date, w)}>Add to calendar</button>
        </Frame>
      </Reveal>
    </section>
  )
}

/* ------------------------------------------------------------------
   Embossed arch invitation card
------------------------------------------------------------------- */
function useSize() {
  const ref = useRef()
  const [s, setS] = useState({ w: 340, h: 760 })
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setS({ w: e.target.offsetWidth, h: e.target.offsetHeight }))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, s]
}

export function InviteCard({ w }) {
  const date = new Date(w.date)
  const [ref, { w: W, h: H }] = useSize()
  const spring = Math.min(170, W * 0.5)
  const a = (inset, extra = 0) =>
    archPath({ x0: inset, x1: W - inset, spring: spring + inset * 0.4, apex: inset * 1.1 + extra, bottom: H - inset, lobes: 5, depth: 0.18 })

  return (
    <section className="section invite-wrap">
      <Reveal className="invite">
        <div ref={ref} className="invite-inner">
          <svg className="invite-frame" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <defs>
              <pattern id="jaliSm" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M4 0 L8 4 L4 8 L0 4Z" fill="none" stroke="#d8bd86" strokeWidth=".6" />
              </pattern>
            </defs>
            <path d={a(2)} fill="#fdfbf8" />
            <path d={a(2)} fill="none" stroke="#fff" strokeWidth="5" transform="translate(-1.2 -1.2)" />
            <path d={a(2)} fill="none" stroke="#dccbb0" strokeWidth="1.6" transform="translate(1 1)" />
            <path d={a(14, 6)} fill="none" stroke="#e4d4b8" strokeWidth="1.2" />
            <path d={a(14, 6)} fill="none" stroke="#fff" strokeWidth="1.2" transform="translate(-1 -1)" />
            <path d={a(22, 10)} fill="none" stroke="url(#gold)" strokeWidth=".9" />
            <rect x="24" y={spring + 40} width="10" height={H - spring - 80} fill="url(#jaliSm)" />
            <rect x={W - 34} y={spring + 40} width="10" height={H - spring - 80} fill="url(#jaliSm)" />
            <circle cx={W / 2} cy="40" r="2.4" fill="url(#gold)" />
          </svg>
          <FloralCorner className="inv-flower" />
          <div className="invite-body">
            <p className="bismillah">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
            <p className="blessing">{w.blessing}</p>
            <Divider />
            <h3 className="name gold-text">{w.groom}</h3>
            {w.groomParents && <p className="caps">Son of<br />{w.groomParents}</p>}
            <p className="with">with</p>
            <h3 className="name gold-text">{w.bride}</h3>
            {w.brideParents && <p className="caps">Daughter of<br />{w.brideParents}</p>}
            <Divider />
            <p className="msg">{w.message}</p>
            <div className="inv-when">
              <div>
                <span>{date.toLocaleString('en', { month: 'short' })}</span>
                <b>{date.getDate()}</b>
                <span>{date.getFullYear()}</span>
              </div>
              <p className="inv-venue">{w.venue.name}</p>
              <div>
                <span>At</span>
                <b>{date.toLocaleString('en', { hour: 'numeric', hour12: true }).split(' ')[0]}</b>
                <span>{date.getHours() < 12 ? 'am' : 'pm'}</span>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/* ------------------------------------------------------------------
   Quran verse on marriage (Ar-Rum 30:21) under an Islamic arch
------------------------------------------------------------------- */
export function Ayah() {
  return (
    <section className="section ayah">
      <Reveal>
        <svg className="ayah-arch" viewBox="0 0 240 70" aria-hidden="true">
          <path d="M8 68 V44 C8 28 60 26 92 16 C106 11 114 6 120 2 C126 6 134 11 148 16 C180 26 232 28 232 44 V68" />
          <path d="M20 68 V47 C20 34 66 32 96 23 C108 19 115 15 120 11 C125 15 132 19 144 23 C174 32 220 34 220 47 V68" className="thin" />
          <g className="star"><Khatam cx={120} cy={34} r={9} /></g>
          <circle cx="120" cy="34" r="2.2" className="dot" />
        </svg>
        <p className="ayah-ar" lang="ar" dir="rtl">
          وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً
        </p>
        <Divider />
        <p className="ayah-en">
          “And of His signs is that He created for you, from among yourselves, spouses that you may find tranquillity in them;
          and He placed between you affection and mercy.”
        </p>
        <p className="ayah-ref">Surah Ar-Rum · 30:21</p>
      </Reveal>
    </section>
  )
}

/* ------------------------------------------------------------------
   Timeline: centre line draws itself as you scroll
------------------------------------------------------------------- */
export function Timeline({ items }) {
  const line = useRef()
  useEffect(() => {
    const el = line.current
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / r.height))
      el.style.setProperty('--p', p.toFixed(3))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section className="section">
      <Reveal>
        <p className="title-ar" lang="ar" dir="rtl">برنامج الحفل</p>
        <h2 className="title">Wedding Timeline</h2>
        <Divider />
      </Reveal>
      <div className="timeline" ref={line}>
        {items.map((it, i) => (
          <TItem key={i} it={it} flip={i % 2 === 1} />
        ))}
      </div>
    </section>
  )
}

function TItem({ it, flip }) {
  const [ref, shown] = useInView(0.4)
  return (
    <div ref={ref} className={`t-item ${flip ? 'flip' : ''} ${shown ? 'in' : ''}`}>
      <div className="t-icon"><Icon name={it.icon} /></div>
      <span className="t-dot" />
      <div className="t-text">
        <p className={`t-time ${it.time.length > 9 ? 'long' : ''}`}>{it.time}</p>
        <p className="t-title">{it.title}</p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------
   Countdown
------------------------------------------------------------------- */
export function Countdown({ date }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const s = Math.max(0, Math.floor((date - now) / 1000))
  const parts = [
    [Math.floor(s / 86400), 'Days', 'أيام'],
    [Math.floor((s % 86400) / 3600), 'Hours', 'ساعات'],
    [Math.floor((s % 3600) / 60), 'Minutes', 'دقائق'],
    [s % 60, 'Seconds', 'ثوانٍ'],
  ]
  return (
    <section className="section countdown-sec">
      <Reveal>
        <p className="title-ar" lang="ar" dir="rtl">العد التنازلي</p>
        <h2 className="title">The Celebration Begins</h2>
        <Divider />
        <div className="countdown">
          {parts.map(([n, l, ar]) => (
            <div key={l} className="cd">
              <span key={n} className="cd-num tick">{String(n).padStart(2, '0')}</span>
              <span className="cd-label">{l}</span>
              <span className="cd-ar" lang="ar">{ar}</span>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}

/* ------------------------------------------------------------------
   Location
------------------------------------------------------------------- */
// Illustrated garden venue in the Wayanad hills — shown until a real /venue.jpg is added
function Palm({ x, base, h, lean = 0, s = 1 }) {
  const top = [x + lean, base - h]
  const fronds = [-150, -120, -95, -70, -40, -15, 10, 200, 165]
  return (
    <g>
      <path d={`M${x} ${base} C${x + lean * 0.2} ${base - h * 0.4} ${x + lean * 0.7} ${base - h * 0.75} ${top[0]} ${top[1]}`}
        fill="none" stroke="#8a7a58" strokeWidth={3.2 * s} strokeLinecap="round" />
      {fronds.map((a) => {
        const r = (a * Math.PI) / 180
        const len = 30 * s
        const ex = top[0] + Math.cos(r) * len
        const ey = top[1] + Math.sin(r) * len * 0.55 + 10 * s
        const mx = top[0] + Math.cos(r) * len * 0.5
        const my = top[1] + Math.sin(r) * len * 0.5 - 6 * s
        return <path key={a} d={`M${top[0]} ${top[1]} Q${mx} ${my} ${ex} ${ey}`} fill="none" stroke="#7d7a52" strokeWidth={2.6 * s} strokeLinecap="round" />
      })}
    </g>
  )
}

function VenueScene() {
  const lights = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    return [70 + t * 220, 122 + Math.sin(t * Math.PI) * 16]
  })
  return (
    <svg className="venue-img" viewBox="0 0 360 260" aria-label="Illustration of the garden venue">
      <defs>
        <linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6eee4" /><stop offset=".7" stopColor="#f7e6c8" /><stop offset="1" stopColor="#f2dcb4" />
        </linearGradient>
        <radialGradient id="vSun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff6dc" /><stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vPool" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d7e6e0" /><stop offset="1" stopColor="#b9d1c9" />
        </linearGradient>
        <linearGradient id="vLawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6d0ab" /><stop offset="1" stopColor="#c7c095" />
        </linearGradient>
      </defs>
      <rect width="360" height="260" fill="url(#vSky)" />
      <circle cx="250" cy="120" r="70" fill="url(#vSun)" />
      {/* misty Wayanad hills */}
      <path d="M0 132 C40 104 80 98 120 112 C160 92 210 86 250 104 C290 90 330 96 360 110 V170 H0Z" fill="#dcd6bf" />
      <path d="M0 150 C50 126 90 128 140 140 C190 120 240 124 290 138 C320 128 345 130 360 136 V180 H0Z" fill="#cdc8a8" opacity=".9" />
      <path d="M0 168 C60 150 120 154 180 160 C240 150 300 152 360 160 V190 H0Z" fill="#bfbb96" opacity=".85" />
      <rect y="150" width="360" height="22" fill="#f8efe2" opacity=".35" />
      {/* lawn and pool */}
      <path d="M0 182 C90 174 270 174 360 182 V260 H0Z" fill="url(#vLawn)" />
      <path d="M96 206 C96 198 104 194 114 194 H246 C256 194 264 198 264 206 V222 C264 230 256 234 246 234 H114 C104 234 96 230 96 222Z" fill="url(#vPool)" stroke="#f4ede1" strokeWidth="3" />
      <path d="M116 208 H160 M190 214 H240 M128 224 H176" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity=".8" />
      {/* white garden gazebo */}
      <g>
        <ellipse cx="180" cy="190" rx="36" ry="4" fill="#b6ae86" opacity=".5" />
        <path d="M152 188 V156 M208 188 V156 M166 188 V158 M194 188 V158" stroke="#fbf7f0" strokeWidth="3" />
        <path d="M146 158 H214 L208 152 H152Z" fill="#fbf7f0" stroke="#d8bf8a" strokeWidth=".8" />
        <path d="M152 152 C160 136 172 128 180 122 C188 128 200 136 208 152Z" fill="#fdfaf4" stroke="#d8bf8a" strokeWidth=".8" />
        <path d="M180 122 V114" stroke="#c9a45c" strokeWidth="1.2" /><circle cx="180" cy="113" r="2" fill="#c9a45c" />
        <path d="M152 160 C160 170 172 170 180 160 C188 170 200 170 208 160" fill="none" stroke="#e8dcc6" strokeWidth="1.5" />
      </g>
      {/* fairy lights */}
      <path d={'M' + lights.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} fill="none" stroke="#b9a47a" strokeWidth=".5" />
      {lights.map(([x, y], i) => (
        <g key={i}><circle cx={x} cy={y + 2} r="4" fill="#ffe3a0" opacity=".35" /><circle cx={x} cy={y + 2} r="1.4" fill="#f6cf74" /></g>
      ))}
      <Palm x={46} base={200} h={96} lean={-8} s={1.1} />
      <Palm x={78} base={196} h={72} lean={10} s={0.85} />
      <Palm x={312} base={202} h={104} lean={10} s={1.15} />
      <Palm x={282} base={196} h={70} lean={-8} s={0.8} />
    </svg>
  )
}

export function Location({ venue }) {
  const q = encodeURIComponent(venue.mapQuery)
  const hasImg = useAsset('/venue.jpg')
  const link = venue.mapLink || `https://www.google.com/maps/search/?api=1&query=${q}`
  return (
    <section className="section location">
      <FloralCorner className="loc-flower" />
      <Reveal>
        <p className="title-ar" lang="ar" dir="rtl">مكان الحفل</p>
        <h2 className="title">Location</h2>
        <Divider />
        {venue.city && <p className="city">{venue.city}</p>}
        <p className="venue-name">{venue.name}</p>
        {venue.address && <p className="venue-address">{venue.address}</p>}
      </Reveal>
      <Reveal className="venue-photo">
        {hasImg ? <img src="/venue.jpg" alt={venue.name} className="venue-img" /> : <VenueScene />}
        <FloralCorner className="vp-flower l" />
        <FloralCorner className="vp-flower r" />
      </Reveal>
      <Reveal className="map-wrap">
        <div className="map">
          <iframe title="Map to the venue" loading="lazy" src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`} />
        </div>
        <a className="btn" target="_blank" rel="noreferrer" href={link}>Get directions</a>
      </Reveal>
    </section>
  )
}

/* ------------------------------------------------------------------
   Dress code
------------------------------------------------------------------- */
// Fashion-sketch figures in traditional wear (faceless, soft pastels)
const SKIN = ['#c99f82', '#b98e70', '#d3ab8d', '#c4987a', '#ba8f72']
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))))
  return `rgb(${c.join(',')})`
}

function Man({ x, color, skin }) {
  const d = shade(color, 0.86)
  return (
    <g>
      <ellipse cx={x} cy="183" rx="20" ry="3" fill="#b9a98a" opacity=".35" />
      <rect x={x - 7} y="118" width="6" height="60" rx="2" fill={shade(color, 1.04)} stroke={d} strokeWidth=".5" />
      <rect x={x + 1} y="118" width="6" height="60" rx="2" fill={shade(color, 1.04)} stroke={d} strokeWidth=".5" />
      <path d={`M${x - 8} 178 h8 v4 h-10z M${x} 178 h8 l2 4 h-10z`} fill="#8a6a46" />
      <path d={`M${x - 3} 34 h6 v8 h-6z`} fill={skin} />
      <path d={`M${x - 14} 44 Q${x} 38 ${x + 14} 44 L${x + 18} 124 Q${x} 128 ${x - 18} 124 Z`} fill={color} stroke={d} strokeWidth=".7" />
      <path d={`M${x - 14} 44 Q${x - 21} 70 ${x - 19} 102`} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <path d={`M${x + 14} 44 Q${x + 21} 70 ${x + 19} 102`} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <path d={`M${x - 14} 44 Q${x - 21} 70 ${x - 19} 102 M${x + 14} 44 Q${x + 21} 70 ${x + 19} 102`} fill="none" stroke={d} strokeWidth=".6" />
      <circle cx={x - 19} cy="105" r="2.6" fill={skin} /><circle cx={x + 19} cy="105" r="2.6" fill={skin} />
      <path d={`M${x} 42 V82`} stroke="#c9a45c" strokeWidth="1" />
      <path d={`M${x - 4} 42 Q${x} 46 ${x + 4} 42`} fill="none" stroke="#c9a45c" strokeWidth="1.1" />
      {[52, 60, 68].map((y) => <circle key={y} cx={x} cy={y} r=".9" fill="#c9a45c" />)}
      <path d={`M${x - 17} 120 Q${x} 124 ${x + 17} 120`} fill="none" stroke="#c9a45c" strokeWidth=".8" />
      <circle cx={x} cy="25" r="9" fill={skin} />
      <path d={`M${x - 9} 24 Q${x - 9} 14 ${x} 14 Q${x + 10} 14 ${x + 9} 23 Q${x + 4} 18 ${x - 9} 24Z`} fill="#3a2a22" />
    </g>
  )
}

function Woman({ x, color, skin }) {
  const d = shade(color, 0.85)
  return (
    <g>
      <ellipse cx={x} cy="183" rx="27" ry="3.2" fill="#b9a98a" opacity=".35" />
      <path d={`M${x - 9} 16 Q${x - 13} 40 ${x - 11} 62 L${x + 11} 62 Q${x + 13} 40 ${x + 9} 16Z`} fill="#3a2a22" />
      <path d={`M${x - 3} 33 h6 v8 h-6z`} fill={skin} />
      <path d={`M${x - 11} 44 Q${x} 39 ${x + 11} 44 L${x + 9} 78 L${x - 9} 78Z`} fill={shade(color, 0.95)} stroke={d} strokeWidth=".6" />
      <path d={`M${x - 9} 77 L${x - 30} 180 Q${x} 186 ${x + 30} 180 L${x + 9} 77 Z`} fill={color} stroke={d} strokeWidth=".7" />
      {[-18, -9, 0, 9, 18].map((o) => <path key={o} d={`M${x + o * 0.3} 80 L${x + o} 180`} stroke={d} strokeWidth=".5" opacity=".6" />)}
      <path d={`M${x - 29} 172 Q${x} 178 ${x + 29} 172`} fill="none" stroke="#c9a45c" strokeWidth="1.4" />
      <path d={`M${x - 9} 78 Q${x} 81 ${x + 9} 78`} fill="none" stroke="#c9a45c" strokeWidth="1" />
      <path d={`M${x - 11} 44 Q${x - 17} 66 ${x - 15} 92`} fill="none" stroke={skin} strokeWidth="4" strokeLinecap="round" />
      <path d={`M${x + 11} 44 Q${x + 17} 66 ${x + 15} 92`} fill="none" stroke={skin} strokeWidth="4" strokeLinecap="round" />
      <path d={`M${x + 11} 42 Q${x + 2} 70 ${x - 16} 96 L${x - 22} 150 Q${x - 6} 110 ${x + 14} 80 Q${x + 20} 60 ${x + 11} 42Z`}
        fill={shade(color, 1.08)} opacity=".7" stroke="#d8bd86" strokeWidth=".6" />
      <circle cx={x} cy="25" r="8.5" fill={skin} />
      <path d={`M${x - 9} 26 Q${x - 10} 14 ${x} 14 Q${x + 10} 14 ${x + 9} 26 Q${x + 2} 18 ${x - 9} 26Z`} fill="#3a2a22" />
      <circle cx={x} cy="18.5" r="1.3" fill="#e6c36d" />
    </g>
  )
}

function GuestsIllustration({ shades }) {
  const [a, b, c] = [shades[0] || '#cdbfdc', shades[1] || '#d8b38c', shades[2] || '#e9d3c8']
  return (
    <svg className="guests" viewBox="0 0 300 190" role="img" aria-label="Guests dressed in traditional attire in pastel shades">
      <Man x={36} color="#f4ede0" skin={SKIN[0]} />
      <Woman x={88} color={c} skin={SKIN[1]} />
      <Man x={146} color={b} skin={SKIN[2]} />
      <Woman x={204} color={a} skin={SKIN[3]} />
      <Man x={262} color="#ebe3f0" skin={SKIN[4]} />
    </svg>
  )
}

export function DressCode({ d }) {
  const hasImg = useAsset('/dresscode.png')
  return (
    <section className="section dress">
      <Reveal>
        <p className="title-ar" lang="ar" dir="rtl">اللباس</p>
        <h2 className="title">Dress Code</h2>
        <Divider />
        <div className="guests-wrap">
          {hasImg ? <img src="/dresscode.png" alt="Dress code inspiration" className="dress-img" /> : <GuestsIllustration shades={d.shades} />}
        </div>
        <p className="msg">{d.before}</p>
        <p className="dress-hl">{d.highlight}</p>
        <p className="msg">{d.after}</p>
      </Reveal>
      <Reveal>
        <Divider />
        <p className="shades-title">Recommended shades</p>
        <ul className="shades">
          {d.shades.map((c, i) => (
            <li key={c}>
              <span className="swatch" style={{ background: c }} />
              {d.shadeNames?.[i] && <span className="shade-name">{d.shadeNames[i]}</span>}
            </li>
          ))}
        </ul>
        {d.notes?.length > 0 && (
          <div className="dress-notes">
            {d.notes.map((n) => <p key={n}>{n}</p>)}
          </div>
        )}
      </Reveal>
    </section>
  )
}

export function Poster() {
  const ok = useAsset('/poster.jpg')
  if (!ok) return null
  return (
    <section className="section">
      <Reveal>
        <p className="title-ar" lang="ar" dir="rtl">بطاقة الدعوة</p>
        <h2 className="title">Invitation Card</h2>
        <Divider />
        <img src="/poster.jpg" alt="Invitation poster" className="poster" />
        <a className="btn" href="/poster.jpg" download>Download invitation</a>
      </Reveal>
    </section>
  )
}

export function Footer({ w }) {
  return (
    <footer className="section footer">
      <FloralCorner className="f-flower l" />
      <FloralCorner className="f-flower r" />
      <Reveal>
        <p className="footer-lead">With love and duas,</p>
        <p className="footer-names"><span className="gold-text">{w.groom}</span><span className="footer-amp">&amp;</span><span className="gold-text">{w.bride}</span></p>
        <Divider />
        <p className="hint">We look forward to celebrating with you</p>
        <p className="footer-credit"><span className="footer-credit-rule" aria-hidden="true">✦</span>Lovingly crafted by a <a href="https://www.instagram.com/mubasheeiir" target="_blank" rel="noopener noreferrer">Palapadiyan</a></p>
      </Reveal>
    </footer>
  )
}
