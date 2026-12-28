import { useEffect, useRef, useState } from 'react'

/** Animates a whole number towards `target`. Jumps straight there if motion is reduced. */
export function useCountUp(target, duration = 700) {
  const [value, setValue] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    if (from === target) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = target
      setValue(target)
      return
    }
    let frame
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(Math.max((now - start) / duration, 0), 1)
      current.current = Math.round(from + (target - from) * (1 - (1 - t) ** 3))
      setValue(current.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration])
  return value
}
