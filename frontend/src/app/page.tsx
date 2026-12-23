import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Stays from '@/components/Stays'
import PhotoReel from '@/components/PhotoReel'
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
import StructuredData from '@/components/StructuredData'
import WildlifeScene from '@/components/Wildlife'
import ScrollCompanion from '@/components/ScrollCompanion'
import { JungleDefs, JungleEdge } from '@/components/JungleArt'
import { MotionProvider } from '@/components/Motion'

export default function HomePage() {
  return (
    <MotionProvider>
      <StructuredData />
      <JungleDefs />
      <Navbar />
      <main className="overflow-x-clip">
        <Hero />
        <About />
        <WildlifeScene />
        <Stays />
        <PhotoReel />
        <JungleEdge kind="canopy" className="bg-cream text-night" />
        <Amenities />
        <JungleEdge kind="grass" className="bg-cream text-forest-deep" />
        <Experiences />
        <JungleEdge kind="canopy" className="bg-cream text-forest-deep" />
        <DayPlanner />
        <GroupGetaway />
        <Gallery />
        <JungleEdge kind="grass" className="bg-cream-soft text-forest-deep" />
        <Nearby />
        <JungleEdge kind="canopy" className="bg-cream text-forest-deep" />
        <Reviews />
        <Location />
        <FAQ />
        <JungleEdge kind="grass" className="bg-cream text-forest-deep" />
        <FinalCta />
      </main>
      <WildlifeScene time="dusk" />
      <Footer />
      <ScrollCompanion />
    </MotionProvider>
  )
}
