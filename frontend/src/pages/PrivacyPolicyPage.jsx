import { Link } from 'react-router-dom'
import SEO from '../components/SEO/SEO'
import './LegalPage.css'

function PrivacyPolicyPage() {
  return (
    <section className="legal-page">
      <SEO
        title="Privacy Policy | Diamond Hill Resort Koyana"
        description="How Diamond Hill Resort collects and uses information submitted through enquiries and booking requests."
        path="/privacy-policy"
      />
      <div className="container legal-page__inner">
        <span className="eyebrow">Legal</span>
        <h1 className="legal-page__heading">Privacy Policy</h1>

        <p className="legal-page__notice">
          This page is a placeholder outline pending final legal review by Diamond Hill Resort. It
          describes, in plain terms, what this website currently collects and how it is used — it is
          not a substitute for a reviewed, legally binding privacy policy.
        </p>

        <h2>Information We Collect</h2>
        <p>
          When you submit an enquiry or a booking request on this website, we collect the details you
          provide — typically your name, mobile number, email address, preferred stay dates, number of
          guests, and any message or special request you include.
        </p>

        <h2>How We Use This Information</h2>
        <p>
          This information is used only to respond to your enquiry, review and confirm booking
          requests, and communicate with you about your stay. It is reviewed by Diamond Hill Resort
          staff and is not sold to third parties.
        </p>

        <h2>Email Notifications</h2>
        <p>
          If you submit a booking request, we may send you email updates about that request (such as a
          confirmation or status change). These emails relate only to your own request.
        </p>

        <h2>Third-Party Services</h2>
        <p>
          Photos on this website may be delivered via Cloudinary, a third-party image hosting service.
          Guest reviews shown on this website are sourced from Google Maps/Google Places. Neither
          service receives the personal details you submit through our enquiry or booking forms.
        </p>

        <h2>Contact</h2>
        <p>
          For questions about this policy or to request that your information be removed, please
          contact Diamond Hill Resort using the details on our{' '}
          <Link to="/contact">Contact page</Link>.
        </p>
      </div>
    </section>
  )
}

export default PrivacyPolicyPage
