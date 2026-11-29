import { useEffect, useRef, useState } from 'react'
import { Sparkle } from './Ornaments'

/*
  Wedding intro built from real images (public/envelope/): envelope.webp, gold.webp, seal.webp.
  Everything sits on a "stage" with the envelope's proportions so the flap cuts match the printed folds.

  Smoothness: every animation only moves, scales or fades layers (GPU-composited); nothing is
  re-blurred or re-masked per frame, and the images are decoded before the first tap.

  0.00  tap: the seal is pressed, the card dips slightly
  0.10  a glowing ring spreads out from the seal; the gold leaf fills in behind it (glints as it passes)
  1.35  the gilding fades back to ivory, a soft glow stays on the seal
  1.80  the top flap lifts on its hinge, darkening as it turns; its shadow shrinks as it rises
  2.10  warm light pours out of the opening; the view pushes in gently
  3.40  the light washes the screen, the couple's names ghost through
  4.50  0.8 s crossfade into the invitation
*/

const ASSETS = ['/envelope/envelope.webp', '/envelope/gold.webp', '/envelope/seal.webp']
const SEAL = [0.502, 0.475] // seal / flap tip, as a fraction of the stage
const SPREAD = 1300 // ms for the glow ring to reach the far corners

// glint positions on the florals (% of the envelope)
const GLINTS = [
  [50, 40], [44, 16], [58, 12], [30, 9], [70, 8], [50, 26], [18, 30], [83, 33], [12, 47], [88, 50],
  [20, 62], [80, 64], [10, 76], [90, 78], [50, 76], [40, 86], [62, 88], [24, 93], [76, 94],
]

const STAGES = ['idle', 'glow', 'gilded', 'open', 'light', 'wash', 'reveal']
const easeOut = (t) => 1 - Math.pow(1 - t, 3)

export default function Envelope({ names, onOpen }) {
  const [stage, setStage] = useState(0)
  const [ready, setReady] = useState(false)
  const stageRef = useRef()
  const gild = useRef()
  const gildInner = useRef()
  const ring = useRef()
  const started = useRef(false) // guards against a fast double tap

  // decode the images up front so nothing stutters on the first frames
  useEffect(() => {
    let alive = true
    Promise.all(ASSETS.map((src) => { const i = new Image(); i.src = src; return i.decode ? i.decode().catch(() => {}) : null }))
      .then(() => alive && setReady(true))
    return () => { alive = false }
  }, [])

  // spreading gold: a circle that grows from the seal (scale) with the gold image counter-scaled inside it,
  // so the gilding is revealed outward without any per-frame repainting
  const spreadGold = () => {
    const st = stageRef.current.getBoundingClientRect()
    const W = st.width, H = st.height
    const cx = W * SEAL[0], cy = H * SEAL[1]
    const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 8
    const g = gild.current, inner = gildInner.current, r = ring.current
    Object.assign(g.style, { width: `${2 * R}px`, height: `${2 * R}px`, left: `${cx - R}px`, top: `${cy - R}px` })
    Object.assign(inner.style, { width: `${W}px`, height: `${H}px`, left: `${R - cx}px`, top: `${R - cy}px`, transformOrigin: `${cx}px ${cy}px` })
    Object.assign(r.style, { width: `${2 * R}px`, height: `${2 * R}px`, left: `${cx - R}px`, top: `${cy - R}px` })

    const steps = 30
    const outer = [], counter = []
    for (let i = 0; i <= steps; i++) {
      const s = Math.max(0.004, easeOut(i / steps))
      outer.push({ transform: `scale(${s})` })
      counter.push({ transform: `scale(${1 / s})` })
    }
    const timing = { duration: SPREAD, easing: 'linear', fill: 'forwards', delay: 100 }
    g.animate(outer, timing)
    inner.animate(counter, timing)
    r.animate(outer, timing)
    r.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.9, offset: 0.75 }, { opacity: 0 }], timing)
    g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.68 }, { opacity: 0 }], { duration: 1650, delay: 100, fill: 'forwards', easing: 'ease-in-out' }) // gone before the flap lifts
  }

  const open = () => {
    if (started.current) return
    started.current = true
    onOpen.start() // background music needs the tap
    const at = (ms, s, fn) => setTimeout(() => { setStage(s); fn?.() }, ms)
    setStage(1)
    spreadGold()
    at(1350, 2)
    at(1800, 3)
    at(2100, 4)
    at(3400, 5)
    at(4500, 6, onOpen.reveal)
    setTimeout(onOpen.done, 5400)
  }

  // glints light up as the ring reaches them
  const glintDelay = (x, y) => {
    const dx = (x / 100 - SEAL[0]) * 941, dy = (y / 100 - SEAL[1]) * 1672
    const R = Math.hypot(941 * 0.502, 1672 * 0.525)
    const f = Math.min(1, Math.hypot(dx, dy) / R)
    return 0.1 + (SPREAD / 1000) * (1 - Math.cbrt(1 - f)) // inverse of the ring's ease-out
  }

  const cls = STAGES.slice(0, stage + 1).join(' ')

  return (
    <div className={`envelope ${cls} ${ready ? 'ready' : ''}`} onClick={open} role="button" tabIndex={0} aria-label="Open the invitation"
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}>
      <div className="env-cam">
        <div className="env-stage" ref={stageRef}>
          <div className="env7-inside" />
          <div className="env-img body" />

          {/* spreading gold leaf */}
          <div className="gild" ref={gild} aria-hidden="true">
            <div className="gild-inner" ref={gildInner}><div className="env-img gold" /></div>
          </div>
          <div className="gild-ring" ref={ring} aria-hidden="true" />

          <div className="env7-glints" aria-hidden="true">
            {GLINTS.map(([x, y], i) => (
              <Sparkle key={i} className="glint-star" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${glintDelay(x, y).toFixed(2)}s` }} />
            ))}
          </div>

          {/* light from inside */}
          <svg className="env7-beams" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs><filter id="beamBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" /></filter></defs>
            <g filter="url(#beamBlur)">
              <path d="M0 0 L50.2 47.5 L100 0 Z" fill="rgba(255, 228, 160, .55)" />
              <path d="M0 0 L50.2 47.5 L100 0" fill="none" stroke="#fff6dc" strokeWidth="2.6" />
            </g>
          </svg>
          <div className="env7-rays" aria-hidden="true" />
          <div className="env7-source" aria-hidden="true" />

          {/* the lifting flap's soft shadow on the envelope */}
          <svg className="flap-cast" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs><filter id="castBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" /></filter></defs>
            <polygon points="0,0 100,0 50.2,48.5" fill="rgba(70, 48, 18, .5)" filter="url(#castBlur)" />
          </svg>

          {/* top flap: two-sided, hinged at the top edge, carrying the seal */}
          <div className="top6-wrap">
            <div className="top6-face front">
              <div className="env-img top" />
              <div className="flap-shade" />
            </div>
            <div className="top6-face back"><div className="back-shade" /></div>
            <div className="seal7">
              <div className="seal7-halo" />
              <img className="seal7-img" src="/envelope/seal.webp" alt="" draggable="false" />
              <div className="seal7-shine" />
            </div>
          </div>
        </div>
      </div>

      <div className="env7-wash" aria-hidden="true" />
      <p className="env7-ghost" aria-hidden="true">{names}</p>
      <p className="env-hint">Tap the seal to open</p>
    </div>
  )
}
