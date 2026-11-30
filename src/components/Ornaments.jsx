import { useEffect, useRef, useState } from 'react'

/* ------------------------------------------------------------------
   Shared SVG defs: emboss + gold-glint filters, gradients.
   Rendered once in <App/>.
------------------------------------------------------------------- */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {/* Letterpress emboss: shapes' alpha is used as a height map, output is only light + shadow */}
        <filter id="emboss" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.8" result="h" />
          <feDiffuseLighting in="h" surfaceScale="4" diffuseConstant="1" lightingColor="#fff" result="L">
            <feDistantLight azimuth="235" elevation="55" />
          </feDiffuseLighting>
          <feColorMatrix in="L" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4.2 0 0 0 -3.44" result="hi" />
          <feColorMatrix in="L" type="matrix" values="0 0 0 0 .6  0 0 0 0 .52  0 0 0 0 .42  -1.5 0 0 0 1.23" result="sh" />
          <feMerge><feMergeNode in="sh" /><feMergeNode in="hi" /></feMerge>
        </filter>

        {/* Gold glint used for the shimmer wave on the envelope */}
        <filter id="glint" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feFlood floodColor="#f5c95c" />
          <feComposite in2="SourceAlpha" operator="in" result="g" />
          <feGaussianBlur in="g" stdDeviation="2.5" result="gb" />
          <feFlood floodColor="#fff4c8" />
          <feComposite in2="SourceAlpha" operator="in" result="w" />
          <feMerge><feMergeNode in="gb" /><feMergeNode in="gb" /><feMergeNode in="g" /><feMergeNode in="w" /></feMerge>
        </filter>

        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#9c7d4c" floodOpacity=".28" />
        </filter>
        <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        <radialGradient id="petalGrad" cx=".5" cy=".55" r=".6">
          <stop offset="0" stopColor="#fffdf9" />
          <stop offset=".7" stopColor="#fbf3e6" />
          <stop offset="1" stopColor="#efdfc4" />
        </radialGradient>
        <radialGradient id="coreGrad" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#fbe7b0" />
          <stop offset="1" stopColor="#d0a352" />
        </radialGradient>
        <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1e6d0" />
          <stop offset="1" stopColor="#d8c29a" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b98a3c" />
          <stop offset=".3" stopColor="#f3dc98" />
          <stop offset=".55" stopColor="#c99b47" />
          <stop offset=".8" stopColor="#f6e2a4" />
          <stop offset="1" stopColor="#a8792f" />
        </linearGradient>
        <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf0d2" />
          <stop offset="1" stopColor="#ecd49a" />
        </linearGradient>
        <radialGradient id="halo">
          <stop offset="0" stopColor="#ffe7a3" stopOpacity=".95" />
          <stop offset=".4" stopColor="#ffd77a" stopOpacity=".45" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

/* ------------------------------------------------------------------
   Flower primitives. Styling comes from the parent class:
   .emb (embossed paper), .glint (gold shimmer), .col (soft colour)
------------------------------------------------------------------- */
const petal = (R) =>
  `M0,0 C${-R * 0.95},${-R * 0.25} ${-R * 0.8},${-R * 1.1} 0,${-R} C${R * 0.8},${-R * 1.1} ${R * 0.95},${-R * 0.25} 0,0Z`

export function Rose({ x = 0, y = 0, r = 20, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => <path key={a} className="petal" d={petal(r)} transform={`rotate(${a})`} />)}
      {[36, 108, 180, 252, 324].map((a) => <path key={a} className="petal" d={petal(r * 0.72)} transform={`rotate(${a})`} />)}
      {[20, 140, 260].map((a) => <path key={a} className="petal" d={petal(r * 0.46)} transform={`rotate(${a})`} />)}
      <circle className="core" r={r * 0.16} />
      <path className="curl"
        d={`M${-r * 0.2},${r * 0.05} C${-r * 0.22},${-r * 0.28} ${r * 0.24},${-r * 0.28} ${r * 0.22},0 C${r * 0.2},${r * 0.22} ${-r * 0.08},${r * 0.2} ${-r * 0.06},0`} />
    </g>
  )
}

export function Blossom({ x = 0, y = 0, r = 7 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} className="petal" cx="0" cy={-r * 0.55} rx={r * 0.42} ry={r * 0.58} transform={`rotate(${a})`} />
      ))}
      <circle className="core" r={r * 0.25} />
    </g>
  )
}

export function Leaf({ x = 0, y = 0, len = 22, rot = 0 }) {
  const w = len * 0.28
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path className="leaf" d={`M0,0 C${len * 0.3},${-w} ${len * 0.75},${-w * 0.8} ${len},0 C${len * 0.75},${w * 0.8} ${len * 0.3},${w} 0,0Z`} />
      <path className="vein" d={`M${len * 0.05},0 L${len * 0.85},0`} />
    </g>
  )
}

export function Bud({ x = 0, y = 0, r = 5, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path className="petal" d={`M0,${r} C${-r},${r * 0.2} ${-r * 0.5},${-r * 1.2} 0,${-r * 1.6} C${r * 0.5},${-r * 1.2} ${r},${r * 0.2} 0,${r}Z`} />
      <path className="leaf" d={`M0,${r} C${-r * 0.9},${r * 0.6} ${-r * 0.8},${-r * 0.1} ${-r * 0.4},${-r * 0.4} L0,${r * 0.4} L${r * 0.4},${-r * 0.4} C${r * 0.8},${-r * 0.1} ${r * 0.9},${r * 0.6} 0,${r}Z`} />
    </g>
  )
}

/* One half of the symmetric bouquet (right side); mirrored for the left */
function BouquetHalf() {
  return (
    <g>
      <path className="stem" d="M8 0 C50 -6 92 -12 150 -4" />
      <path className="stem" d="M8 6 C40 30 72 36 112 38" />
      <path className="stem" d="M6 -8 C28 -30 50 -42 78 -48" />
      {[
        [22, -36, 26, -70], [58, -34, 24, -40], [64, 22, 24, 30], [92, -22, 22, -28], [96, 20, 20, 25],
        [128, 0, 20, -5], [138, -18, 14, -38], [20, 44, 24, 100], [52, 48, 20, 62], [118, 16, 16, 34], [150, -4, 12, -10],
      ].map(([x, y, l, r], i) => <Leaf key={i} x={x} y={y} len={l} rot={r} />)}
      {[[102, 36, 5, 40], [142, 12, 4.5, 80], [74, -48, 5, -30]].map(([x, y, r, a], i) => <Bud key={i} x={x} y={y} r={r} rot={a} />)}
      {[[86, -38, 7], [124, -28, 6], [60, 42, 6]].map(([x, y, r], i) => <Blossom key={i} x={x} y={y} r={r} />)}
      {[[150, -24, 1.6], [154, 16, 1.6], [134, 32, 1.4], [32, -52, 1.6], [110, -40, 1.3]].map(([x, y, r], i) => (
        <circle key={i} className="berry" cx={x} cy={y} r={r} />
      ))}
      <Rose x={40} y={-14} r={17} rot={15} />
      <Rose x={36} y={26} r={15} rot={-20} />
      <Rose x={78} y={4} r={12} rot={40} />
      <Rose x={110} y={-10} r={8} rot={5} />
    </g>
  )
}

export function Bouquet({ className = '', style, flip = false, filter }) {
  return (
    <svg className={className} style={style} viewBox="-165 -70 330 140" aria-hidden="true">
      {/* filter sits on an untransformed group: Chrome's lighting filter breaks under flipped transforms */}
      <g filter={filter}>
        <g transform={flip ? 'rotate(180)' : undefined}>
          <BouquetHalf />
          <g transform="scale(-1 1)"><BouquetHalf /></g>
          <Rose r={26} rot={8} />
        </g>
      </g>
    </svg>
  )
}

export function Vine({ className = '', style, filter, flip = false }) {
  const leaves = []
  for (let y = -170; y <= 170; y += 22) {
    const side = (y / 22) % 2 ? 1 : -1
    leaves.push(<Leaf key={y} x={side * 3} y={y} len={17} rot={side > 0 ? -35 : 215} />)
  }
  return (
    <svg className={className} style={style} viewBox="-40 -190 80 380" aria-hidden="true">
      <g filter={filter}><g transform={flip ? 'rotate(180)' : undefined}>
        <path className="stem" d="M0 -185 C14 -140 -14 -100 0 -60 S14 20 0 60 S-14 140 0 185" />
        {leaves}
        {[[-12, -150, 7], [12, -95, 6], [-10, 10, 7], [12, 95, 6], [-12, 150, 7]].map(([x, y, r], i) => <Blossom key={i} x={x} y={y} r={r} />)}
        {[[14, -130, 4, 30], [-14, -45, 4, -30], [14, 130, 4, 30]].map(([x, y, r, a], i) => <Bud key={i} x={x} y={y} r={r} rot={a} />)}
        <Rose x={0} y={-60} r={13} rot={20} />
        <Rose x={0} y={55} r={14} rot={-15} />
      </g></g>
    </svg>
  )
}

/* Bare groups (no <svg>) for composing larger embossed artwork */
export function BouquetG() {
  return (<><BouquetHalf /><g transform="scale(-1 1)"><BouquetHalf /></g><Rose r={26} rot={8} /></>)
}

export function VineG() {
  const leaves = []
  for (let y = -170; y <= 170; y += 22) {
    const side = (y / 22) % 2 ? 1 : -1
    leaves.push(<Leaf key={y} x={side * 3} y={y} len={17} rot={side > 0 ? -35 : 215} />)
  }
  return (
    <>
      <path className="stem" d="M0 -185 C14 -140 -14 -100 0 -60 S14 20 0 60 S-14 140 0 185" />
      {leaves}
      {[[-12, -150, 7], [12, -95, 6], [-10, 10, 7], [12, 95, 6], [-12, 150, 7]].map(([x, y, r], i) => <Blossom key={i} x={x} y={y} r={r} />)}
      <Rose x={0} y={-60} r={13} rot={20} />
      <Rose x={0} y={55} r={14} rot={-15} />
    </>
  )
}

/* Coloured cluster for corners (soft ivory roses, champagne leaves) */
export function FloralCorner({ className = '', style }) {
  return (
    <svg className={`col ${className}`} style={style} viewBox="-20 -20 200 200" aria-hidden="true">
      <g filter="url(#soft)">
        {[[60, 30, 50, 30], [40, 60, 46, 70], [90, 70, 40, 20], [20, 100, 36, 100], [110, 20, 34, -10],
          [130, 50, 30, 10], [10, 130, 30, 110], [140, 10, 26, -20], [70, 120, 30, 60]].map(([x, y, l, r], i) => (
          <Leaf key={i} x={x} y={y} len={l} rot={r} />
        ))}
        {[[150, 40, 2], [160, 20, 1.6], [30, 150, 2], [16, 160, 1.6], [120, 90, 1.8]].map(([x, y, r], i) => (
          <circle key={i} className="berry" cx={x} cy={y} r={r} />
        ))}
        <Bud x={120} y={70} r={6} rot={50} />
        <Bud x={60} y={110} r={6} rot={30} />
        <Blossom x={100} y={95} r={9} />
        <Blossom x={140} y={70} r={7} />
        <Rose x={60} y={60} r={30} rot={10} />
        <Rose x={20} y={40} r={22} rot={-20} />
        <Rose x={100} y={35} r={20} rot={30} />
        <Rose x={30} y={85} r={18} rot={45} />
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------
   Mughal cusped arch path generator (used by hero + invite card)
------------------------------------------------------------------- */
export function archPath({ x0, x1, spring, apex, bottom, lobes = 5, depth = 0.2, close = true }) {
  const cx = (x0 + x1) / 2
  const w = cx - x0
  const h = spring - apex
  const R = (h * h + w * w) / (2 * w) // pointed arch radius
  const phiA = Math.acos(1 - w / R)
  const pts = []
  for (let i = 0; i <= lobes; i++) {
    const phi = (i / lobes) * phiA
    pts.push([x0 + R * (1 - Math.cos(phi)), spring - R * Math.sin(phi)])
  }
  const right = pts.slice(0, -1).reverse().map(([x, y]) => [2 * cx - x, y])
  const all = [...pts, ...right]
  let d = `M${x0},${bottom} L${x0},${spring}`
  for (let i = 1; i < all.length; i++) {
    const [px, py] = all[i - 1]
    const [x, y] = all[i]
    const r = Math.hypot(x - px, y - py) * (0.5 + depth)
    d += ` A${r.toFixed(2)},${r.toFixed(2)} 0 0 1 ${x.toFixed(2)},${y.toFixed(2)}`
  }
  d += ` L${x1},${bottom}`
  return close ? d + ' Z' : d
}

/* ------------------------------------------------------------------
   Small ornaments
------------------------------------------------------------------- */
// 8-point star (khatam) used as the centre of dividers and ornaments
export function Khatam({ cx = 0, cy = 0, r = 6, className = 'fill' }) {
  const sq = (rot) => {
    const pts = [0, 1, 2, 3].map((i) => {
      const a = ((i * 90 + rot) * Math.PI) / 180
      return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`
    })
    return <polygon points={pts.join(' ')} />
  }
  return <g className={className}>{sq(0)}{sq(45)}</g>
}

export function Divider({ label }) {
  return (
    <div className="divider" aria-hidden={!label}>
      <svg viewBox="0 0 200 20" width="160" height="16">
        <path d="M0 10 H76 M124 10 H200" stroke="currentColor" strokeWidth=".7" />
        <path d="M60 10 L66 7 L72 10 L66 13 Z M128 10 L134 7 L140 10 L134 13 Z" fill="currentColor" opacity=".75" />
        <g fill="currentColor"><Khatam cx={100} cy={10} r={8.5} /></g>
        <circle cx="100" cy="10" r="3" fill="var(--paper, #f8f4f1)" />
        <circle cx="100" cy="10" r="1.3" fill="currentColor" />
        <circle cx="82" cy="10" r="1.4" fill="currentColor" /><circle cx="118" cy="10" r="1.4" fill="currentColor" />
      </svg>
      {label && <span>{label}</span>}
    </div>
  )
}

export function Sparkle({ className = '', style }) {
  return (
    <svg className={`sparkle ${className}`} style={style} viewBox="-10 -10 20 20" aria-hidden="true">
      <path d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10Z" />
    </svg>
  )
}

export function Lantern({ className = '', style, chain = 60 }) {
  return (
    <svg className={`lantern ${className}`} style={style} viewBox={`-30 0 60 ${chain + 110}`} aria-hidden="true">
      <line x1="0" y1="0" x2="0" y2={chain} stroke="#c9a45c" strokeWidth="1.2" />
      <g transform={`translate(0 ${chain})`}>
        <circle className="lantern-halo" cx="0" cy="48" r="30" fill="url(#halo)" />
        <path d="M0 0 L6 8 H-6 Z" fill="url(#gold)" />
        <path d="M-12 8 H12 L16 20 H-16 Z" fill="url(#gold)" />
        <path d="M-16 20 H16 L13 74 H-13 Z" fill="#fff3d2" stroke="url(#gold)" strokeWidth="2" />
        <path d="M-5 20 V74 M5 20 V74" stroke="#d9b770" strokeWidth=".8" />
        <path d="M-16 20 C-8 34 8 34 16 20" fill="none" stroke="#d9b770" strokeWidth=".8" />
        <ellipse className="flame" cx="0" cy="50" rx="5" ry="10" fill="#ffd86b" />
        <ellipse cx="0" cy="52" rx="2.4" ry="5" fill="#fff8de" />
        <path d="M-13 74 H13 L8 86 H-8 Z" fill="url(#gold)" />
        <path d="M-3 86 H3 L0 98 Z" fill="url(#gold)" />
      </g>
    </svg>
  )
}

/* Stationery card: ivory stock, gold double rule, flourish in each corner */
function CornerCurl({ className }) {
  // Islamic corner: double rule meeting at a small 8-point star rosette
  return (
    <svg className={`frame-corner ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M2 38 V2 H38" fill="none" stroke="url(#gold)" strokeWidth="1.1" />
      <path d="M7 38 V7 H38" fill="none" stroke="url(#gold)" strokeWidth=".5" opacity=".7" />
      <g fill="none" stroke="url(#gold)" strokeWidth=".8"><Khatam cx={14} cy={14} r={6.5} className="" /></g>
      <circle cx="14" cy="14" r="1.6" fill="url(#gold)" />
    </svg>
  )
}

export function Frame({ children, className = '' }) {
  return (
    <div className={`frame ${className}`}>
      <CornerCurl className="tl" /><CornerCurl className="tr" />
      <CornerCurl className="bl" /><CornerCurl className="br" />
      {children}
    </div>
  )
}

/* Line-art illustrations for the timeline (gold, softly filled) */
const ICONS = {
  arch: (
    <>
      <path d="M14 76 V34 C14 18 28 14 34 8 C37 5 39 3 40 0 C41 3 43 5 46 8 C52 14 66 18 66 34 V76" />
      <path d="M24 76 V38 C24 28 34 22 40 18 C46 22 56 28 56 38 V76" className="fill" />
      <path d="M24 46 L40 52 V76 M56 46 L40 52" />
      <path d="M4 76 H76" />
      <circle cx="10" cy="68" r="6" className="fill" /><circle cx="70" cy="68" r="6" className="fill" />
      <circle cx="16" cy="60" r="4" className="fill" /><circle cx="64" cy="60" r="4" className="fill" />
    </>
  ),
  bride: (
    <>
      <circle cx="40" cy="14" r="6" className="fill" />
      <path d="M34 12 C28 20 22 40 14 76 H66 C58 40 52 20 46 12" className="fill" />
      <path d="M33 24 H47 L54 76 M26 76 L33 24" />
      <path d="M36 32 C40 36 44 32 44 32" />
      <circle cx="22" cy="58" r="5" className="fill" /><circle cx="58" cy="60" r="6" className="fill" />
      <path d="M8 76 H72" />
    </>
  ),
  moon: (
    <>
      <path d="M18 76 V44 C18 30 30 26 40 18 C50 26 62 30 62 44 V76" className="fill" />
      <path d="M40 18 V8" /><path d="M36 6 A5 5 0 1 0 44 6 A4 4 0 1 1 36 6Z" className="fill" />
      <path d="M30 76 V58 A10 10 0 0 1 50 58 V76" />
      <path d="M8 76 V50 M72 76 V50 M6 50 H10 M70 50 H74" />
      <path d="M2 76 H78" />
    </>
  ),
  dish: (
    <>
      <path d="M12 60 C12 38 26 26 40 26 C54 26 68 38 68 60 Z" className="fill" />
      <circle cx="40" cy="22" r="4" className="fill" />
      <path d="M4 64 H76 M10 70 H70" />
      <path d="M22 50 C24 40 30 34 36 32" />
      <circle cx="12" cy="74" r="4" className="fill" /><circle cx="68" cy="74" r="4" className="fill" />
    </>
  ),
  camera: (
    <>
      <path d="M40 4 V20 M40 60 V76 M4 40 H20 M60 40 H76 M14 14 L26 26 M54 54 L66 66 M66 14 L54 26 M26 54 L14 66" />
      <circle cx="40" cy="40" r="12" className="fill" />
      <circle cx="40" cy="40" r="4" />
    </>
  ),
}

export function Icon({ name }) {
  return (
    <svg className="t-svg" viewBox="0 0 80 80" width="88" height="88" fill="none" stroke="url(#gold)" strokeWidth="1.6"
      strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {ICONS[name] || ICONS.arch}
    </svg>
  )
}

/* ------------------------------------------------------------------
   Behaviour helpers
------------------------------------------------------------------- */
export function useInView(threshold = 0.2) {
  const ref = useRef()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect() }
    }, { threshold })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [threshold])
  return [ref, shown]
}

// Fades + un-blurs children in when scrolled into view
export function Reveal({ children, className = '', as: Tag = 'div', ...rest }) {
  const [ref, shown] = useInView(0.15)
  return <Tag ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`} {...rest}>{children}</Tag>
}

// Checks whether an optional file exists in /public
export function useAsset(src) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const i = new Image()
    i.onload = () => setOk(true)
    i.src = src
  }, [src])
  return ok
}

/* Floating golden dust over the whole page */
export function GoldDust({ count = 28 }) {
  const ref = useRef()
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current
    const ctx = c.getContext('2d')
    let w, h, raf
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => {
      w = c.offsetWidth; h = c.offsetHeight
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    const ps = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.8,
      vy: 0.12 + Math.random() * 0.3, vx: (Math.random() - 0.5) * 0.15, t: Math.random() * 6.28, s: 0.01 + Math.random() * 0.03,
    }))
    const tick = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        p.y -= p.vy; p.x += p.vx + Math.sin(p.t) * 0.15; p.t += p.s
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w }
        const a = 0.35 + 0.45 * Math.abs(Math.sin(p.t))
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5)
        g.addColorStop(0, `rgba(255,236,170,${a})`)
        g.addColorStop(0.3, `rgba(232,190,96,${a * 0.5})`)
        g.addColorStop(1, 'rgba(232,190,96,0)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.29); ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [count])
  return <canvas ref={ref} className="gold-dust" aria-hidden="true" />
}
