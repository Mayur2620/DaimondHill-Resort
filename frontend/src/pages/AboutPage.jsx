import About from '../components/About/About'
import SEO from '../components/SEO/SEO'

function AboutPage() {
  return (
    <>
      <SEO
        title="About Diamond Hill Resort | Koyana"
        description="Diamond Hill Resort in Koyana offers a peaceful escape for families and nature lovers — comfortable stays, scenic surroundings, home-style food and memorable outdoor experiences."
        path="/about"
      />
      <About />
    </>
  )
}

export default AboutPage
