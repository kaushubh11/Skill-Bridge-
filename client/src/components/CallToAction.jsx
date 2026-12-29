import { Link } from 'react-router-dom'
import { useInView } from '../hooks/useInView.js'
import Bridge from './Bridge.jsx'
import { Arrow } from './Icons.jsx'

export default function CallToAction() {
  const [ref, inView] = useInView(0.25)
  return (
    <section ref={ref} className={`cta reveal ${inView ? 'in-view' : ''}`}>
      <h2>Start building your <em>bridge.</em></h2>
      <p>Create a free account and see exactly where you stand today.</p>
      <div className="cta-actions">
        <Link className="button" to="/signup?role=graduate">Create free account <Arrow /></Link>
        <Link className="text-button" to="/signup?role=employer">I am hiring</Link>
      </div>
      <Bridge />
    </section>
  )
}
