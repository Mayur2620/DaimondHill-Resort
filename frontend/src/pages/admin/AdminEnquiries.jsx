import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../../components/admin/StatusBadge'
import { useAdminAuth } from '../../context/useAdminAuth'
import { getEnquiries } from '../../services/adminApi'
import { formatAdminDate } from '../../utils/adminFormatters'
import './AdminEnquiries.css'

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'closed', label: 'Closed' },
]

const LIMIT = 20
const SEARCH_DEBOUNCE_MS = 400

function AdminEnquiries() {
  const { logout } = useAdminAuth()
  const [enquiries, setEnquiries] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, total: 0, totalPages: 0 })
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // Debounce free typing; pressing Enter (form submit) applies immediately.
  useEffect(() => {
    const handle = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(handle)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const result = await getEnquiries({ page, limit: LIMIT, status: statusFilter, search })
        if (!cancelled) {
          setEnquiries(result.data)
          setPagination(result.pagination)
        }
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) {
          logout()
          return
        }
        setError(err.message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [page, statusFilter, search, logout])

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value)
    setPage(1)
  }

  const hasActiveFilters = Boolean(statusFilter || search)

  const handleClearFilters = () => {
    setStatusFilter('')
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Enquiries</h1>
          <p>Manage enquiries received from Diamond Hill Resort visitors.</p>
        </div>
        {!isLoading && <span className="admin-page-header__meta">{pagination.total} total</span>}
      </div>

      <div className="admin-enquiries__toolbar">
        <form className="admin-enquiries__search" onSubmit={handleSearchSubmit} role="search">
          <Search size={16} strokeWidth={1.5} className="admin-enquiries__search-icon" />
          <input
            type="text"
            placeholder="Search name, mobile or email..."
            aria-label="Search enquiries"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </form>

        <div className="admin-enquiries__status-filter" role="group" aria-label="Filter by status">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value || 'all'}
              type="button"
              className={`admin-enquiries__status-pill ${
                statusFilter === option.value ? 'admin-enquiries__status-pill--active' : ''
              }`}
              onClick={() => handleStatusFilterChange({ target: { value: option.value } })}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="admin-error-banner">{error}</p>}

      {!isLoading && enquiries.length === 0 ? (
        <div className="admin-state">
          <p className="admin-state__title">
            {hasActiveFilters ? 'No enquiries match the selected filters.' : 'No enquiries found.'}
          </p>
          {hasActiveFilters && (
            <button type="button" className="admin-btn admin-btn--outline" onClick={handleClearFilters}>
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop / tablet table */}
          <div className="admin-table-wrapper admin-enquiries__table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Guest</th>
                  <th>Mobile</th>
                  <th>Interested In</th>
                  <th>Check-in</th>
                  <th>Guests</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading &&
                  Array.from({ length: 6 }, (_, index) => (
                    <tr key={index}>
                      <td colSpan={9}>
                        <div className="admin-skeleton" style={{ width: '100%', height: 18 }} />
                      </td>
                    </tr>
                  ))}

                {!isLoading &&
                  enquiries.map((enquiry) => (
                    <tr key={enquiry.id}>
                      <td>{enquiry.id}</td>
                      <td>{enquiry.name}</td>
                      <td>{enquiry.mobile}</td>
                      <td>{enquiry.interestedIn || '—'}</td>
                      <td>{formatAdminDate(enquiry.checkIn)}</td>
                      <td>{enquiry.guests ?? '—'}</td>
                      <td>
                        <StatusBadge status={enquiry.status} />
                      </td>
                      <td>{formatAdminDate(enquiry.createdAt)}</td>
                      <td>
                        <Link to={`/admin/enquiries/${enquiry.id}`} className="admin-table__view-link">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="admin-enquiry-cards">
            {isLoading &&
              Array.from({ length: 4 }, (_, index) => (
                <div className="admin-enquiry-card admin-enquiry-card--skeleton" key={index}>
                  <div className="admin-skeleton" style={{ width: '60%', height: 16 }} />
                  <div className="admin-skeleton" style={{ width: '40%', height: 12, marginTop: 8 }} />
                </div>
              ))}

            {!isLoading &&
              enquiries.map((enquiry) => (
                <div className="admin-enquiry-card" key={enquiry.id}>
                  <div className="admin-enquiry-card__header">
                    <span className="admin-enquiry-card__name">{enquiry.name}</span>
                    <StatusBadge status={enquiry.status} />
                  </div>
                  <div className="admin-enquiry-card__row">
                    <span>Mobile</span>
                    <span>{enquiry.mobile}</span>
                  </div>
                  <div className="admin-enquiry-card__row">
                    <span>Interested In</span>
                    <span>{enquiry.interestedIn || '—'}</span>
                  </div>
                  <div className="admin-enquiry-card__row">
                    <span>Received</span>
                    <span>{formatAdminDate(enquiry.createdAt)}</span>
                  </div>
                  <Link
                    to={`/admin/enquiries/${enquiry.id}`}
                    className="admin-btn admin-btn--outline admin-enquiry-card__view"
                  >
                    View
                  </Link>
                </div>
              ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="admin-pagination">
              <button
                type="button"
                className="admin-btn admin-btn--outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </button>
              <span className="admin-pagination__label">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="admin-btn admin-btn--outline"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AdminEnquiries
