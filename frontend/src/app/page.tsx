import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Stays from '@/components/Stays'
import Amenities from '@/components/Amenities'
import Experiences from '@/components/Experiences'
import DayPlanner from '@/components/DayPlanner'
import GroupGetaway from '@/components/GroupGetaway'
import Gallery from '@/components/Gallery'
import Nearby from '@/components/Nearby'
import Reviews from '@/components/Reviews'
import Location from '@/components/Location'
import FAQ from '@/components/FAQ'
import FinalCta from '@/components/FinalCta'
import Footer from '@/components/Footer'
import FooterStrip from '@/components/FooterStrip'
import StructuredData from '@/components/StructuredData'

export default function HomePage() {
  return (
    <>
      <StructuredData />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Stays />
        <Amenities />
        <Experiences />
        <DayPlanner />
        <GroupGetaway />
        <Gallery />
        <Nearby />
        <Reviews />
        <Location />
        <FAQ />
        <FinalCta />
      </main>
      <FooterStrip />
      <Footer />
    </>
  )
}
