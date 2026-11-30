import { useEffect, useRef, useState } from 'react'
import { wedding as w } from './config'
import Envelope from './components/Envelope'
import Wishes from './components/Wishes'
import { SvgDefs } from './components/Ornaments'
import { Hero, DateReveal, InviteCard, Ayah, Timeline, Countdown, Location, Poster, Footer } from './components/Sections'

const MUSIC_VOLUME = 0.55

// Background music with smooth fades. Uses a Web Audio gain node, because iPhones ignore audio.volume.
function useMusic(src) {
  const el = useRef(null)
  const ctx = useRef(null)
  const gain = useRef(null)
  const wanted = useRef(false) // the guest's choice, kept while the app is in the background
  const [playing, setPlaying] = useState(false)
  const [available, setAvailable] = useState(true)

  useEffect(() => {
    const a = new Audio(src)
    a.loop = true
    a.preload = 'none'
    const warm = setTimeout(() => { a.preload = 'auto'; a.load() }, 1500) // fetch after the envelope images
    a.addEventListener('error', () => setAvailable(false))
    el.current = a
    return () => { clearTimeout(warm); a.pause() }
  }, [src])

  const ensureGraph = () => {
    if (ctx.current || !window.AudioContext && !window.webkitAudioContext) return
    const AC = window.AudioContext || window.webkitAudioContext
    ctx.current = new AC()
    gain.current = ctx.current.createGain()
    gain.current.gain.value = 0
    ctx.current.createMediaElementSource(el.current).connect(gain.current).connect(ctx.current.destination)
  }

  const fade = (to, seconds) => {
    if (gain.current) {
      const g = gain.current.gain
      const now = ctx.current.currentTime
      g.cancelScheduledValues(now)
      g.setValueAtTime(g.value, now)
      g.linearRampToValueAtTime(to, now + seconds)
    } else {
      el.current.volume = to
    }
  }

  const play = (seconds = 4) => {
    const a = el.current
    if (!a) return
    wanted.current = true
    ensureGraph()
    ctx.current?.resume()
    a.play().then(() => { setPlaying(true); fade(MUSIC_VOLUME, seconds) }).catch(() => {})
  }

  const pause = (seconds = 0.8, remember = false) => {
    if (!remember) wanted.current = false
    fade(0, seconds)
    setPlaying(false)
    // only stop if nothing asked to play again during the fade
    setTimeout(() => { if (remember ? document.hidden : !wanted.current) el.current?.pause() }, seconds * 1000 + 50)
  }

  // quietly pause while the guest is in another app, and resume when they come back
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && wanted.current) pause(0.4, true)
      else if (!document.hidden && wanted.current) play(1.5)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  })

  return { play, pause, playing, available }
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [revealed, setRevealed] = useState(false) // page starts appearing as the glow fades
  const music = useMusic('/music.mp3')
  const date = new Date(w.date)

  // always open on the intro, even after a refresh
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])

  // keep the page still while the envelope is closed
  useEffect(() => {
    document.documentElement.style.overflow = opened ? '' : 'hidden'
  }, [opened])

  return (
    <>
      <SvgDefs />

      {!opened && (
        <Envelope names={`${w.groom} & ${w.bride}`}
          onOpen={{ start: () => music.play(4), reveal: () => setRevealed(true), done: () => setOpened(true) }} />
      )}

      <main className="page">
        <Hero w={w} opened={revealed} />
        <DateReveal date={date} w={w} />
        <InviteCard w={w} />
        <Ayah />
        <Timeline items={w.timeline} />
        <Countdown date={date} />
        <Location venue={w.venue} />
        <Wishes url={w.wishesUrl} couple={`${w.groom} & ${w.bride}`} />
        <Poster />
        <Footer w={w} />
      </main>

      {opened && music.available && (
        <button className={`music ${music.playing ? 'on' : ''}`} onClick={() => (music.playing ? music.pause() : music.play(1.5))}
          aria-label={music.playing ? 'Pause music' : 'Play music'}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="spk">
            <path className="spk-body" d="M4 9.5h3.2L11.5 6v12l-4.3-3.5H4z" />
            {music.playing ? (
              <g className="spk-waves">
                <path className="w1" d="M14.6 9.6a3.4 3.4 0 0 1 0 4.8" />
                <path className="w2" d="M17.2 7.2a6.8 6.8 0 0 1 0 9.6" />
              </g>
            ) : (
              <path className="spk-x" d="M15.2 9.6l4.8 4.8M20 9.6l-4.8 4.8" />
            )}
          </svg>
        </button>
      )}
    </>
  )
}
