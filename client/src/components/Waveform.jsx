/** Sound bars. The first `played` bars are lime, the rest are muted. */
export default function Waveform({ heights, played, size = 'small' }) {
  return (
    <div className={`waveform waveform-${size}`} aria-hidden="true">
      {heights.map((height, i) => (
        <i key={i} className={i < played ? 'played' : ''} style={{ height, '--i': i }} />
      ))}
    </div>
  )
}
