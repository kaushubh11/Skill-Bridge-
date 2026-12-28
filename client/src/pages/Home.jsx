import Nav from '../components/Nav.jsx'
import Hero from '../components/Hero.jsx'
import Features from '../components/Features.jsx'
import Steps from '../components/Steps.jsx'
import CallToAction from '../components/CallToAction.jsx'
import Footer from '../components/Footer.jsx'

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Features />
        <Steps />
        <CallToAction />
      </main>
      <Footer />
    </>
  )
}
