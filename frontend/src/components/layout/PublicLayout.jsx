import { Outlet } from 'react-router-dom'
import Footer from '../Footer/Footer'
import MobileActions from '../MobileActions/MobileActions'
import Navbar from '../Navbar/Navbar'

function PublicLayout() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      {/* tabIndex={-1}: programmatically focusable (so the skip link above
          actually moves keyboard/screen-reader focus here, not just the
          page scroll position) without adding this to the normal Tab order. */}
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <MobileActions />
    </>
  )
}

export default PublicLayout
