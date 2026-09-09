import Reviews from '../components/Reviews/Reviews'
import SEO from '../components/SEO/SEO'

function ReviewsPage() {
  return (
    <>
      <SEO
        title="Guest Reviews | Diamond Hill Resort Koyana"
        description="Read guest reviews and Google ratings for Diamond Hill Resort in Koyana, Maharashtra."
        path="/reviews"
      />
      <Reviews />
    </>
  )
}

export default ReviewsPage
