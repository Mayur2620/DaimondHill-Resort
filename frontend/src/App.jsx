import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute'
import PublicLayout from './components/layout/PublicLayout'
import PageLoading from './components/PageLoading/PageLoading'
import { AdminAuthProvider } from './context/AdminAuthContext'
import { SiteContentProvider } from './context/SiteContentContext'
import AdminLayout from './layouts/AdminLayout'
import Home from './pages/Home'

const AboutPage = lazy(() => import('./pages/AboutPage'))
const BookingPage = lazy(() => import('./pages/BookingPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const DiningPage = lazy(() => import('./pages/DiningPage'))
const ExperiencesPage = lazy(() => import('./pages/ExperiencesPage'))
const GalleryPage = lazy(() => import('./pages/GalleryPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const PackageDetailPage = lazy(() => import('./pages/PackageDetailPage'))
const PackagesPage = lazy(() => import('./pages/PackagesPage'))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'))
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'))
const StayDetailPage = lazy(() => import('./pages/StayDetailPage'))
const StayPage = lazy(() => import('./pages/StayPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))

const AdminBookingDetail = lazy(() => import('./pages/admin/AdminBookingDetail'))
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings'))
const AdminContent = lazy(() => import('./pages/admin/AdminContent'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminDiningForm = lazy(() => import('./pages/admin/AdminDiningForm'))
const AdminDiningList = lazy(() => import('./pages/admin/AdminDiningList'))
const AdminEnquiries = lazy(() => import('./pages/admin/AdminEnquiries'))
const AdminEnquiryDetail = lazy(() => import('./pages/admin/AdminEnquiryDetail'))
const AdminExperienceForm = lazy(() => import('./pages/admin/AdminExperienceForm'))
const AdminExperiences = lazy(() => import('./pages/admin/AdminExperiences'))
const AdminGallery = lazy(() => import('./pages/admin/AdminGallery'))
const AdminGalleryForm = lazy(() => import('./pages/admin/AdminGalleryForm'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminPackageForm = lazy(() => import('./pages/admin/AdminPackageForm'))
const AdminPackages = lazy(() => import('./pages/admin/AdminPackages'))
const AdminStayAvailability = lazy(() => import('./pages/admin/AdminStayAvailability'))
const AdminStayForm = lazy(() => import('./pages/admin/AdminStayForm'))
const AdminStayRates = lazy(() => import('./pages/admin/AdminStayRates'))
const AdminStays = lazy(() => import('./pages/admin/AdminStays'))

function App() {
  return (
    <AdminAuthProvider>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route
            element={
              <SiteContentProvider>
                <PublicLayout />
              </SiteContentProvider>
            }
          >
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/stay" element={<StayPage />} />
            <Route path="/stay/:slug" element={<StayDetailPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/packages/:slug" element={<PackageDetailPage />} />
            <Route path="/experiences" element={<ExperiencesPage />} />
            <Route path="/dining" element={<DiningPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route element={<ProtectedAdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/bookings" element={<AdminBookings />} />
              <Route path="/admin/bookings/:id" element={<AdminBookingDetail />} />
              <Route path="/admin/enquiries" element={<AdminEnquiries />} />
              <Route path="/admin/enquiries/:id" element={<AdminEnquiryDetail />} />
              <Route path="/admin/stays" element={<AdminStays />} />
              <Route path="/admin/stays/new" element={<AdminStayForm />} />
              <Route path="/admin/stays/:id/edit" element={<AdminStayForm />} />
              <Route path="/admin/stays/:id/availability" element={<AdminStayAvailability />} />
              <Route path="/admin/stays/:id/rates" element={<AdminStayRates />} />
              <Route path="/admin/packages" element={<AdminPackages />} />
              <Route path="/admin/packages/new" element={<AdminPackageForm />} />
              <Route path="/admin/packages/:id/edit" element={<AdminPackageForm />} />
              <Route path="/admin/experiences" element={<AdminExperiences />} />
              <Route path="/admin/experiences/new" element={<AdminExperienceForm />} />
              <Route path="/admin/experiences/:id/edit" element={<AdminExperienceForm />} />
              <Route path="/admin/dining" element={<AdminDiningList />} />
              <Route path="/admin/dining/new" element={<AdminDiningForm />} />
              <Route path="/admin/dining/:id/edit" element={<AdminDiningForm />} />
              <Route path="/admin/gallery" element={<AdminGallery />} />
              <Route path="/admin/gallery/new" element={<AdminGalleryForm />} />
              <Route path="/admin/gallery/:id/edit" element={<AdminGalleryForm />} />
              <Route path="/admin/content" element={<AdminContent />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </AdminAuthProvider>
  )
}

export default App
