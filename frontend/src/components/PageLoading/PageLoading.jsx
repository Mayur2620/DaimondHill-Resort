import './PageLoading.css'

// Suspense fallback shown briefly while a lazy-loaded route chunk downloads.
// Public and admin routes share this — deliberately unbranded/minimal so it
// never competes with the page it's about to be replaced by.
function PageLoading() {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      <span className="page-loading__spinner" aria-hidden="true" />
      <span className="page-loading__text">Loading…</span>
    </div>
  )
}

export default PageLoading
