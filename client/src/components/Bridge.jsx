// Each cable runs from the deck (y = 130) up to the arch, which is a parabola.
const cables = Array.from({ length: 13 }, (_, i) => {
  const t = (i + 1) / 14
  return { x: 520 * t, top: 130 - 520 * t * (1 - t) }
})

// One path each, or two halves that are drawn from the banks towards the middle.
const whole = { deck: ['M0 130H520'], arch: ['M0 130C173.33 -43.33 346.67 -43.33 520 130'] }
const halves = {
  deck: ['M0 130H260', 'M520 130H260'],
  arch: ['M0 130C86.67 43.33 173.33 0 260 0', 'M520 130C433.33 43.33 346.67 0 260 0'],
}

export default function Bridge({ split = false }) {
  const { deck, arch } = split ? halves : whole
  return (
    <svg className="bridge" viewBox="0 -3 520 137" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      {deck.map((d) => <path key={d} className="bridge-deck" pathLength="1" d={d} strokeWidth="5" />)}
      {arch.map((d) => <path key={d} className="bridge-arch" pathLength="1" d={d} />)}
      {cables.map(({ x, top }, i) => (
        <path key={x} className="bridge-cable" pathLength="1" style={{ '--i': i }} d={`M${x} ${top}V130`} />
      ))}
    </svg>
  )
}
