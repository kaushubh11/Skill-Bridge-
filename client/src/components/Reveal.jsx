import { useInView } from '../hooks/useInView.js'

/** Fades its content up the first time it scrolls into view, and adds `in-view` for child animations. */
export default function Reveal({ as: Tag = 'div', className = '', delay = 0, threshold = 0.15, style, ...props }) {
  const [ref, inView] = useInView(threshold)
  return (
    <Tag ref={ref} className={`reveal ${className} ${inView ? 'in-view' : ''}`} style={{ '--delay': `${delay}ms`, ...style }} {...props} />
  )
}
