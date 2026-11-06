import { useEffect, useRef, useState } from 'react'
import { Aperture, BatteryMedium } from 'lucide-react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { HERO_IMAGE } from '@/data/heroData'
import { useLanguage } from '@/i18n/useLanguage'
import './ViewfinderImage.css'

/**
 * Pointer springs: slow, heavily damped — the photograph glides after the
 * cursor like a camera operator easing a rig, never snapping.
 */
const IMAGE_SPRING = { stiffness: 55, damping: 17, mass: 1 }

/**
 * Focus-frame spring: snappier with a touch of overshoot mass, so the AF
 * brackets visibly trail the pointer and settle when it rests.
 */
const AF_SPRING = { stiffness: 130, damping: 19, mass: 0.55 }

/**
 * Pointer position normalised to -0.5..0.5 of the frame. The AF frame centre
 * is clamped tighter so the brackets (38% x 30% of the frame) never leave the
 * photograph or slide over the REC row and the metadata bar.
 */
const AF_CLAMP_X = 0.3
const AF_CLAMP_Y = 0.34

/**
 * Photograph travel at full pointer deflection (normalised 1.0): a restrained
 * cinematic nudge — the composition leans with the cursor, never jumps.
 */
const IMAGE_MAX_X = 11
const IMAGE_MAX_Y = 9

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

const formatTimecode = (frames) => {
  const pad = (n) => String(n).padStart(2, '0')
  const seconds = Math.floor(frames / 25)
  return `${pad(Math.floor(seconds / 3600))}:${pad(
    Math.floor((seconds % 3600) / 60),
  )}:${pad(seconds % 60)}:${pad(frames % 25)}`
}

/**
 * THE VIEWFINDER PHOTOGRAPH
 * A single wedding photograph inside a camera frame. The image parallaxes
 * with the pointer (springs), an AF bracket pair tracks the pointer and
 * "locks" when the cursor rests, and a barely-perceptible idle drift keeps
 * the frame alive when the visitor isn't touching the mouse. All engine
 * values are motion values — pointer movement never re-renders React.
 */
export default function ViewfinderImage() {
  const { t } = useLanguage()
  const reduced = useReducedMotion()
  const frameRef = useRef(null)
  const settleRef = useRef(-1)
  const timeRef = useRef(null)
  const [locked, setLocked] = useState(true)

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const rawFx = useMotionValue(0)
  const rawFy = useMotionValue(0)
  const rawScale = useMotionValue(1)

  const imgX = useSpring(rawX, IMAGE_SPRING)
  const imgY = useSpring(rawY, IMAGE_SPRING)
  const imgScale = useSpring(rawScale, IMAGE_SPRING)
  const afX = useSpring(rawFx, AF_SPRING)
  const afY = useSpring(rawFy, AF_SPRING)

  const px = useTransform(imgX, (v) => v * IMAGE_MAX_X)
  const py = useTransform(imgY, (v) => v * IMAGE_MAX_Y)
  const afLeft = useTransform(afX, (v) => `${(v + 0.5) * 100}%`)
  const afTop = useTransform(afY, (v) => `${(v + 0.5) * 100}%`)

  const handleMove = (event) => {
    if (reduced) return
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    const u = clamp(
      (event.clientX - rect.left) / rect.width - 0.5,
      -0.5,
      0.5,
    )
    const v = clamp(
      (event.clientY - rect.top) / rect.height - 0.5,
      -0.5,
      0.5,
    )
    rawX.set(u)
    rawY.set(v)
    rawFx.set(clamp(u, -AF_CLAMP_X, AF_CLAMP_X))
    rawFy.set(clamp(v, -AF_CLAMP_Y, AF_CLAMP_Y))
    rawScale.set(1.05)

    // Focus seeking: brackets go translucent while the pointer moves, and
    // AF locks ~360ms after it rests. One boolean flip per gesture — no
    // per-event renders.
    setLocked(false)
    window.clearTimeout(settleRef.current)
    settleRef.current = window.setTimeout(() => setLocked(true), 360)
  }

  const handleLeave = () => {
    if (reduced) return
    rawX.set(0)
    rawY.set(0)
    rawFx.set(0)
    rawFy.set(0)
    rawScale.set(1)
    window.clearTimeout(settleRef.current)
    setLocked(true)
  }

  // Touch: pointerdown places the focus immediately (no dead first-tap).
  const handleDown = handleMove

  useEffect(
    () => () => {
      window.clearTimeout(settleRef.current)
    },
    [],
  )

  // REC timecode runs at 25fps, written straight to the DOM node — a ticking
  // clock must not drive a React render every 40ms.
  useEffect(() => {
    if (reduced) return undefined
    let frames = 0
    const id = window.setInterval(() => {
      frames += 1
      if (timeRef.current) timeRef.current.textContent = formatTimecode(frames)
    }, 40)
    return () => window.clearInterval(id)
  }, [reduced])

  const pointerHandlers = reduced
    ? undefined
    : {
        onPointerMove: handleMove,
        onPointerDown: handleDown,
        onPointerLeave: handleLeave,
      }

  return (
    <figure className="vf__figure">
      <div
        ref={frameRef}
        className="vf__frame"
        data-locked={locked || undefined}
        {...pointerHandlers}
      >
        {/*
          Three composited layers: outer = pointer parallax + hover scale,
          inner = idle drift. Nesting keeps the two motions independent so
          they never fight over one transform.
        */}
        <motion.div className="vf__parallax" style={{ x: px, y: py, scale: imgScale }}>
          <motion.div
            className="vf__drift"
            animate={
              reduced
                ? undefined
                : { x: [0, 6, -4, 0], y: [0, -4, 3, 0] }
            }
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 26, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <img
              className="vf__img"
              src={HERO_IMAGE.src}
              alt={t.hero.imageAlt}
              width={1260}
              height={1575}
              loading="eager"
              decoding="async"
            />
          </motion.div>
        </motion.div>

        {/* Autofocus brackets — follow the pointer, lock when it rests. */}
        <motion.div
          className="vf__af"
          style={{ left: afLeft, top: afTop }}
          aria-hidden="true"
        >
          <div className="vf__af-center">
            <motion.div
              className="vf__af-box"
              initial={reduced ? false : { opacity: 0, scale: 1.28 }}
              animate={{ opacity: locked ? 1 : 0.55, scale: locked ? 0.93 : 1 }}
              transition={{ type: 'spring', stiffness: 170, damping: 19 }}
            >
              <i className="vf__af-corner vf__af-corner--tl" />
              <i className="vf__af-corner vf__af-corner--tr" />
              <i className="vf__af-corner vf__af-corner--bl" />
              <i className="vf__af-corner vf__af-corner--br" />
              <span className="vf__af-lock" data-locked={locked || undefined}>
                AF&nbsp;LOCK
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* Camera chrome — decorative, whisper opacity, pointer-transparent. */}
        <div className="vf__chrome" aria-hidden="true">
          <div className="vf__chrome-top">
            <span className="vf__rec">
              <i className="vf__rec-dot" />
              REC
            </span>
            <span ref={timeRef} className="vf__time">
              00:00:00:00
            </span>
            <Aperture className="vf__aperture" size={18} strokeWidth={1.5} />
            <span className="vf__meta">
              4K · 25P
              <BatteryMedium size={16} strokeWidth={1.5} />
            </span>
          </div>

          <i className="vf__corner vf__corner--tl" />
          <i className="vf__corner vf__corner--tr" />
          <i className="vf__corner vf__corner--bl" />
          <i className="vf__corner vf__corner--br" />

          <div className="vf__chrome-bottom">
            <span>ISO 400</span>
            <span>F 2.8</span>
            <span>1/50</span>
          </div>
        </div>
      </div>

      <figcaption className="vf__note">{t.hero.imageNote}</figcaption>
    </figure>
  )
}
