import Gallery from '../components/Gallery/Gallery'
import SEO from '../components/SEO/SEO'

function GalleryPage() {
  return (
    <>
      <SEO
        title="Diamond Hill Resort Gallery | Koyana"
        description="Browse photos of stays, adventures, food and scenic moments at Diamond Hill Resort in Koyana, Maharashtra."
        path="/gallery"
      />
      <Gallery />
    </>
  )
}

export default GalleryPage
