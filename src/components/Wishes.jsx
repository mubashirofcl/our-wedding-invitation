import { useCallback, useEffect, useRef, useState } from 'react'
import { Divider, Frame, Reveal, Sparkle } from './Ornaments'

/*
  Wishes & Duas: guests leave a name and a short wish; everyone sees them on a wall of cards.
  Wishes are stored in a Google Sheet through a small Apps Script web app (see WISHES_SETUP.md).
  Until `wishesUrl` is set in config.js, wishes are kept only in this browser so the section can be previewed.
*/

const MAX_NAME = 30
const MAX_WISH = 150
const PAGE = 8
const REFRESH_MS = 30000
const PREVIEW_KEY = 'nikkah-wishes-preview'

const BLOCKED = ['fuck', 'shit', 'bitch', 'bastard', 'asshole', 'dick', 'pussy', 'cunt', 'slut', 'whore', 'motherfucker', 'nigger', 'retard', 'porn', 'sex']
const isBlocked = (text) => {
  const plain = text.toLowerCase().replace(/[^a-z]+/g, ' ')
  const squashed = plain.replace(/ /g, '')
  return BLOCKED.some((w) => new RegExp(`\\b${w}\\b`).test(plain) || (w.length > 4 && squashed.includes(w)))
}

function readPreview() {
  try { return JSON.parse(localStorage.getItem(PREVIEW_KEY)) || [] } catch { return [] }
}
function writePreview(list) {
  try { localStorage.setItem(PREVIEW_KEY, JSON.stringify(list)) } catch { /* storage unavailable */ }
}

function timeAgo(t) {
  if (!t) return ''
  const s = Math.max(0, (Date.now() - t) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`
  return new Date(t).toLocaleDateString('en', { day: 'numeric', month: 'short' })
}

function WishCard({ w, fresh, i }) {
  return (
    <li className={`wish-card ${fresh ? 'fresh' : ''}`} style={{ '--tilt': `${[-1.4, 1.1, -0.6, 1.5, -1, 0.7][i % 6]}deg` }}>
      <span className="wish-pin" aria-hidden="true">♡</span>
      <p className="wish-text">{w.wish}</p>
      <p className="wish-name">— {w.name}</p>
      <p className="wish-time">{timeAgo(w.time)}</p>
    </li>
  )
}

export default function Wishes({ url, couple }) {
  const [wishes, setWishes] = useState(null) // null = loading
  const [shown, setShown] = useState(PAGE)
  const [name, setName] = useState('')
  const [wish, setWish] = useState('')
  const [trap, setTrap] = useState('') // honeypot: hidden from people, filled by bots
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')
  const [freshKey, setFreshKey] = useState(null)
  const busy = useRef(false)

  const load = useCallback(async () => {
    if (!url) { setWishes(readPreview()); return }
    try {
      const res = await fetch(url, { cache: 'no-store' })
      const data = await res.json()
      if (Array.isArray(data.wishes)) setWishes(data.wishes)
    } catch {
      setWishes((cur) => cur || [])
    }
  }, [url])

  // load now, then refresh quietly every 30 s while the page is open
  useEffect(() => {
    load()
    const t = setInterval(() => document.visibilityState === 'visible' && load(), REFRESH_MS)
    return () => clearInterval(t)
  }, [load])

  const submit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    const n = name.trim().replace(/\s+/g, ' ')
    const m = wish.trim().replace(/\s+/g, ' ')
    if (!n || !m) { setStatus('error'); setError('Please add your name and a wish.'); return }
    if (isBlocked(`${n} ${m}`)) { setStatus('error'); setError('Please keep your wish kind and family-friendly.'); return }

    busy.current = true
    setStatus('sending'); setError('')
    const entry = { name: n.slice(0, MAX_NAME), wish: m.slice(0, MAX_WISH), time: Date.now() }
    try {
      if (url) {
        // text/plain keeps this a "simple" request, which Apps Script accepts from any site
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...entry, website: trap }) })
        const data = await res.json()
        if (!data.ok) throw new Error(data.error || 'Your wish could not be sent. Please try again.')
      } else {
        writePreview([entry, ...readPreview()])
      }
      setWishes((cur) => [entry, ...(cur || [])])
      setFreshKey(entry.time)
      setStatus('sent')
      setName(''); setWish('')
    } catch (err) {
      setStatus('error')
      setError(err.message && !err.message.includes('fetch') ? err.message : 'Your wish could not be sent. Check your connection and try again.')
    } finally {
      busy.current = false
    }
  }

  const list = wishes || []

  return (
    <section className="section wishes" id="wishes">
      <Reveal>
        <p className="title-ar" lang="ar" dir="rtl">التهاني والدعوات</p>
        <h2 className="title">Wishes &amp; Duas</h2>
        <Divider />
        <p className="hint">Leave a few words of love for {couple}</p>
      </Reveal>

      <Reveal>
        <Frame className="wish-form-frame">
          {status === 'sent' ? (
            <div className="wish-thanks" role="status">
              <span className="thanks-heart" aria-hidden="true">♡</span>
              {[0, 1, 2, 3].map((i) => <Sparkle key={i} className={`burst b${i}`} />)}
              <p className="thanks-title">Jazakallah khair</p>
              <p className="msg">Your wish has been added to the wall below.</p>
              <button type="button" className="btn ghost" onClick={() => setStatus('idle')}>Write another wish</button>
            </div>
          ) : (
            <form className="wish-form" onSubmit={submit} noValidate>
              <label className="field">
                <span>Your name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_NAME} autoComplete="name" placeholder="e.g. Ayesha & family" />
              </label>
              <label className="field">
                <span>Your wish</span>
                <textarea value={wish} onChange={(e) => setWish(e.target.value)} maxLength={MAX_WISH} rows={4}
                  placeholder="May Allah bless your union with love, mercy and happiness…" />
                <small className={`count ${wish.length >= MAX_WISH ? 'full' : wish.length >= MAX_WISH - 20 ? 'near' : ''}`} aria-live="polite">
                  {wish.length >= MAX_WISH ? 'Limit reached · ' : ''}{wish.length}/{MAX_WISH}
                </small>
              </label>
              <label className="trap" aria-hidden="true">
                Website <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
              </label>
              {status === 'error' && <p className="wish-error" role="alert">{error}</p>}
              <button className="btn" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send wishes'}
              </button>
            </form>
          )}
        </Frame>
      </Reveal>

      <div className="wish-wall" aria-live="polite">
        {wishes === null ? (
          <ul className="wish-list">{[0, 1, 2, 3].map((i) => <li key={i} className="wish-card skeleton" />)}</ul>
        ) : list.length === 0 ? (
          <p className="wish-empty">Be the first to send your wishes ♡</p>
        ) : (
          <>
            <p className="wish-count">{list.length} {list.length === 1 ? 'wish' : 'wishes'} so far</p>
            <ul className="wish-list">
              {list.slice(0, shown).map((w, i) => <WishCard key={`${w.time}-${w.name}`} w={w} i={i} fresh={w.time === freshKey} />)}
            </ul>
            {list.length > shown && (
              <button type="button" className="btn ghost more" onClick={() => setShown((s) => s + PAGE)}>Show more wishes</button>
            )}
          </>
        )}
      </div>
    </section>
  )
}
