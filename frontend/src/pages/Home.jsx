import { useEffect, useState } from 'react'
import About from '../components/About/About'
import Dining from '../components/Dining/Dining'
import Enquiry from '../components/Enquiry/Enquiry'
import Experiences from '../components/Experiences/Experiences'
import GalleryPreview from '../components/Gallery/GalleryPreview'
import Hero from '../components/Hero/Hero'
import Location from '../components/Location/Location'
import PackagesPreview from '../components/Packages/PackagesPreview'
import Reviews from '../components/Reviews/Reviews'
import SEO from '../components/SEO/SEO'
import StructuredData from '../components/SEO/StructuredData'
import Stay from '../components/Stay/Stay'
import { useSiteContent } from '../context/useSiteContent'
import { heroContent } from '../data/siteContent'
import { getGalleryImages } from '../services/galleryService'
import { getPackages } from '../services/packageService'
import { getStays } from '../services/stayService'
import { buildLodgingBusinessSchema } from '../utils/seo'

const STAY_PREVIEW_LIMIT = 3
const GALLERY_PREVIEW_LIMIT = 6
const PACKAGES_PREVIEW_LIMIT = 3

function Home() {
  const { contactInfo } = useSiteContent()
  const [previewStays, setPreviewStays] = useState([])
  const [previewImages, setPreviewImages] = useState([])
  const [previewPackages, setPreviewPackages] = useState([])

  useEffect(() => {
    let cancelled = false

    async function loadStays() {
      try {
        const stays = await getStays()
        if (!cancelled) setPreviewStays(stays.slice(0, STAY_PREVIEW_LIMIT))
      } catch {
        // The homepage preview fails quietly — the full /stay page shows the real error state.
      }
    }

    async function loadGallery() {
      try {
        const images = await getGalleryImages()
        if (!cancelled) setPreviewImages(images.slice(0, GALLERY_PREVIEW_LIMIT))
      } catch {
        // The homepage preview fails quietly — the full /gallery page shows the real error state.
      }
    }

    async function loadPackages() {
      try {
        const packages = await getPackages()
        if (!cancelled) setPreviewPackages(packages.slice(0, PACKAGES_PREVIEW_LIMIT))
      } catch {
        // The homepage preview fails quietly — the full /packages page shows the real error state.
      }
    }

    loadStays()
    loadGallery()
    loadPackages()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <SEO
        title="Diamond Hill Resort | Resort in Koyana, Maharashtra"
        description="Discover Diamond Hill Resort in Koyana, Maharashtra — peaceful stays, trekking, jungle safari, camping, dining and memorable nature experiences."
        path="/"
        ogImage={heroContent.image}
      />
      <StructuredData
        data={buildLodgingBusinessSchema({ contactInfo, imageUrl: heroContent.image })}
      />
      <Hero />
      <About variant="home" />
      <Experiences preview />
      {previewStays.length > 0 && <Stay stays={previewStays} />}
      {previewPackages.length > 0 && <PackagesPreview packages={previewPackages} />}
      <Dining preview />
      <Reviews preview />
      {previewImages.length > 0 && <GalleryPreview images={previewImages} />}
      <Enquiry />
      <Location />
    </>
  )
}

export default Home
