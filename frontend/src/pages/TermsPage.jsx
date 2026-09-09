import { Link } from 'react-router-dom'
import SEO from '../components/SEO/SEO'
import './LegalPage.css'

function TermsPage() {
  return (
    <section className="legal-page">
      <SEO
        title="Terms & Conditions | Diamond Hill Resort Koyana"
        description="Terms covering booking requests, availability, and stays at Diamond Hill Resort in Koyana."
        path="/terms"
      />
      <div className="container legal-page__inner">
        <span className="eyebrow">Legal</span>
        <h1 className="legal-page__heading">Terms &amp; Conditions</h1>

        <p className="legal-page__notice">
          This page is a placeholder outline pending final legal review by Diamond Hill Resort. It is
          not a substitute for reviewed, legally binding terms and conditions.
        </p>

        <h2>Booking Requests</h2>
        <p>
          Submitting a booking through this website sends a booking <em>request</em> — it is not an
          instant confirmation. Diamond Hill Resort reviews every request and confirms availability
          and the final amount directly with you before your stay is confirmed.
        </p>

        <h2>No Online Payment</h2>
        <p>
          This website does not currently collect any online payment. Any amount shown during the
          booking process is an estimate only; payment arrangements are handled directly with Diamond
          Hill Resort.
        </p>

        <h2>Pricing</h2>
        <p>
          Prices displayed on this website reflect current rates configured by Diamond Hill Resort and
          may change. The amount confirmed by the resort at the time of booking is the amount that
          applies to your stay.
        </p>

        <h2>Changes &amp; Cancellations</h2>
        <p>
          For changes or cancellations to a booking request, please contact Diamond Hill Resort
          directly using the details on our <Link to="/contact">Contact page</Link>.
        </p>

        <h2>Website Content</h2>
        <p>
          Information on this website (facilities, experiences, availability) is provided in good
          faith and may be updated from time to time. Please confirm specific details directly with
          Diamond Hill Resort before your visit.
        </p>
      </div>
    </section>
  )
}

export default TermsPage
