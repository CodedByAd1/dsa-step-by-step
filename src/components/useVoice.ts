import { useEffect, useRef, useState } from 'react'
import { forEnglishVoice, forHindiVoice } from '../lib/hinglish.ts'
import { bestVoice, spoken } from '../lib/speech.ts'

/** Whether the voice is on. The device remembers it. `toggle` is missing where there is no voice. */
export function useVoiceSwitch(offered: boolean) {
  const [on, setOn] = useState(false)
  const [able, setAble] = useState(false)
  const [tapped, setTapped] = useState(false)
  useEffect(() => {
    if (!offered || !('speechSynthesis' in window)) return
    // Many browsers find their voices a moment after the page has started.
    const look = () => {
      // The list can also be empty for a moment later on, and that must not switch the voice off.
      if (!bestVoice(speechSynthesis.getVoices())) return
      setAble(true)
      setOn(localStorage.getItem('voice') === 'on')
    }
    look()
    speechSynthesis.addEventListener?.('voiceschanged', look)
    return () => speechSynthesis.removeEventListener?.('voiceschanged', look)
  }, [offered])
  return {
    on,
    /** Turned on just now, and not remembered from an earlier visit. */
    tapped,
    toggle: able ? () => {
      localStorage.setItem('voice', on ? 'off' : 'on')
      setOn(!on)
      setTapped(!on)
    } : undefined,
  }
}

interface Reading { /** The sentences are in Hinglish. */ hindi: boolean; on: boolean; tapped: boolean; frames: { note: string }[]; at: number; playing: boolean; speed: number; next(): void }

/** Reads the sentence of each step. While the animation plays, the next step waits for the end of the sentence. */
export function useReader(now: Reading) {
  const { hindi, on, frames, at, playing } = now
  const latest = useRef(now)
  const before = useRef(now)
  const current = useRef<SpeechSynthesisUtterance>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => { latest.current = now })

  useEffect(() => {
    const was = before.current
    before.current = latest.current
    const quiet = () => {
      clearTimeout(timer.current)
      current.current = null
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel()
    }
    if (!on) {
      if (was.on) quiet()
      return
    }
    const moved = was.frames !== frames || was.at !== at
    // A page must not talk before someone taps it, so a voice that is still on from an earlier visit waits for the next step.
    if ((moved && was.on) || (latest.current.tapped && !was.on) || (playing && !was.playing)) {
      quiet()
      const voice = bestVoice(speechSynthesis.getVoices(), hindi)
      const text = spoken(frames[at].note)
      const u = new SpeechSynthesisUtterance(!hindi ? text : voice && /^hi/i.test(voice.lang) ? forHindiVoice(text) : forEnglishVoice(text))
      if (voice) [u.voice, u.lang] = [voice, voice.lang]
      u.rate = latest.current.speed ** 0.35
      const done = (pause: number) => {
        if (current.current !== u) return
        current.current = null
        clearTimeout(timer.current)
        timer.current = setTimeout(() => { if (latest.current.playing) latest.current.next() }, pause)
      }
      const say = () => {
        speechSynthesis.speak(u)
        clearTimeout(timer.current)
        // Some browsers forget to say that a sentence has ended. Nothing may hang because of that.
        timer.current = setTimeout(done, (4000 + u.text.length * 130) / u.rate, 0)
      }
      let cut = false
      u.onend = () => done(350 / u.rate)
      u.onerror = e => {
        if (current.current !== u) return
        // The system can cut a sentence off, so it gets a second try. Without any sound, a step lasts as long as it does with the voice off.
        if (e.error === 'interrupted' && !cut) {
          cut = true
          say()
        } else done(1100 / latest.current.speed)
      }
      current.current = u
      say()
    } else if (was.playing && !playing && at < frames.length - 1) quiet()
  }, [hindi, on, frames, at, playing])

  useEffect(() => {
    const stop = () => {
      clearTimeout(timer.current)
      if (current.current) speechSynthesis.cancel()
      current.current = null
    }
    addEventListener('pagehide', stop)
    return () => {
      removeEventListener('pagehide', stop)
      stop()
    }
  }, [])
}
