// Each cable runs from the deck (y = 130) up to the arch, which is a parabola.
const cables = Array.from({ length: 13 }, (_, i) => {
  const t = (i + 1) / 14
  return { x: 520 * t, top: 130 - 520 * t * (1 - t) }
})

export default function Bridge() {
  return (
    <svg className="bridge" viewBox="0 -3 520 137" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path className="bridge-deck" pathLength="1" d="M0 130H520" strokeWidth="5" />
      <path className="bridge-arch" pathLength="1" d="M0 130C173.33 -43.33 346.67 -43.33 520 130" />
      {cables.map(({ x, top }, i) => (
        <path key={x} className="bridge-cable" pathLength="1" style={{ '--i': i }} d={`M${x} ${top}V130`} />
      ))}
    </svg>
  )
}
