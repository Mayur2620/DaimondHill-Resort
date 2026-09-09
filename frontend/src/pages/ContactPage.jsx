import Enquiry from '../components/Enquiry/Enquiry'
import Location from '../components/Location/Location'
import SEO from '../components/SEO/SEO'

function ContactPage() {
  return (
    <>
      <SEO
        title="Contact Diamond Hill Resort | Koyana"
        description="Get in touch with Diamond Hill Resort in Koyana — enquire about stays, packages and experiences, or plan your visit."
        path="/contact"
      />
      <Enquiry asPageHeading />
      <Location />
    </>
  )
}

export default ContactPage
