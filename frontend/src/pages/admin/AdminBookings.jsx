import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../../components/admin/StatusBadge'
import { useAdminAuth } from '../../context/useAdminAuth'
import { getBookings } from '../../services/adminApi'
import { formatAdminDate } from '../../utils/adminFormatters'
import { formatCurrencyINR } from '../../utils/formatCurrency'
import './AdminBookings.css'

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'checked_in', label: 'Checked In' },
  { value: 'checked_out', label: 'Checked Out' },
  { value: 'cancelled', label: 'Cancelled' },
]

const LIMIT = 20
const SEARCH_DEBOUNCE_MS = 400

function guestsSummary(booking) {
  const parts = [`${booking.adults} Adult${booking.adults === 1 ? '' : 's'}`]
  if (booking.children > 0) parts.push(`${booking.children} Child${booking.children === 1 ? '' : 'ren'}`)
  return parts.join(', ')
}

function AdminBookings() {
  const { logout } = useAdminAuth()
  const [bookings, setBookings] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, total: 0, totalPages: 0 })
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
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
        const result = await getBookings({ page, limit: LIMIT, status: statusFilter, search, fromDate, toDate })
        if (!cancelled) {
          setBookings(result.data)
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
  }, [page, statusFilter, search, fromDate, toDate, logout])

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value)
    setPage(1)
  }

  const hasActiveFilters = Boolean(statusFilter || search || fromDate || toDate)

  const handleClearFilters = () => {
    setStatusFilter('')
    setSearchInput('')
    setSearch('')
    setFromDate('')
    setToDate('')
    setPage(1)
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Booking Requests</h1>
          <p>Review and manage stay booking requests received from guests.</p>
        </div>
        {!isLoading && <span className="admin-page-header__meta">{pagination.total} total</span>}
      </div>

      <div className="admin-bookings__toolbar">
        <form className="admin-bookings__search" onSubmit={handleSearchSubmit} role="search">
          <Search size={16} strokeWidth={1.5} className="admin-bookings__search-icon" />
          <input
            type="text"
            placeholder="Search reference, name or mobile..."
            aria-label="Search bookings"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </form>

        <div className="admin-bookings__dates">
          <label>
            <span>From</span>
            <input
              type="date"
              value={fromDate}
              onChange={(event) => {
                setFromDate(event.target.value)
                setPage(1)
              }}
            />
          </label>
          <label>
            <span>To</span>
            <input
              type="date"
              value={toDate}
              onChange={(event) => {
                setToDate(event.target.value)
                setPage(1)
              }}
            />
          </label>
        </div>
      </div>

      <div className="admin-bookings__status-filter" role="group" aria-label="Filter by status">
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option.value || 'all'}
            type="button"
            className={`admin-bookings__status-pill ${
              statusFilter === option.value ? 'admin-bookings__status-pill--active' : ''
            }`}
            onClick={() => handleStatusFilterChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {error && <p className="admin-error-banner">{error}</p>}

      {!isLoading && bookings.length === 0 ? (
        <div className="admin-state">
          <p className="admin-state__title">
            {hasActiveFilters ? 'No bookings match the selected filters.' : 'No booking requests yet.'}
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
          <div className="admin-table-wrapper admin-bookings__table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Guest</th>
                  <th>Stay</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Guests</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th className="admin-bookings__col-est-total">Est. Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading &&
                  Array.from({ length: 6 }, (_, index) => (
                    <tr key={index}>
                      <td colSpan={10}>
                        <div className="admin-skeleton" style={{ width: '100%', height: 18 }} />
                      </td>
                    </tr>
                  ))}

                {!isLoading &&
                  bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <span className="admin-table__primary">{booking.bookingReference}</span>
                      </td>
                      <td>{booking.guestName}</td>
                      <td>{booking.stayName || '—'}</td>
                      <td>{formatAdminDate(booking.checkIn)}</td>
                      <td>{formatAdminDate(booking.checkOut)}</td>
                      <td>{guestsSummary(booking)}</td>
                      <td>
                        <StatusBadge status={booking.status} />
                      </td>
                      <td>{formatAdminDate(booking.createdAt)}</td>
                      <td className="admin-bookings__col-est-total">
                        {booking.quotedTotal !== null && booking.quotedTotal !== undefined
                          ? formatCurrencyINR(booking.quotedTotal)
                          : '—'}
                      </td>
                      <td>
                        <Link to={`/admin/bookings/${booking.id}`} className="admin-table__view-link">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="admin-booking-cards">
            {isLoading &&
              Array.from({ length: 4 }, (_, index) => (
                <div className="admin-booking-card admin-booking-card--skeleton" key={index}>
                  <div className="admin-skeleton" style={{ width: '60%', height: 16 }} />
                  <div className="admin-skeleton" style={{ width: '40%', height: 12, marginTop: 8 }} />
                </div>
              ))}

            {!isLoading &&
              bookings.map((booking) => (
                <div className="admin-booking-card" key={booking.id}>
                  <div className="admin-booking-card__header">
                    <span className="admin-booking-card__name">{booking.bookingReference}</span>
                    <StatusBadge status={booking.status} />
                  </div>
                  <div className="admin-booking-card__row">
                    <span>Guest</span>
                    <span>{booking.guestName}</span>
                  </div>
                  <div className="admin-booking-card__row">
                    <span>Stay</span>
                    <span>{booking.stayName || '—'}</span>
                  </div>
                  <div className="admin-booking-card__row">
                    <span>Dates</span>
                    <span>
                      {formatAdminDate(booking.checkIn)} – {formatAdminDate(booking.checkOut)}
                    </span>
                  </div>
                  <div className="admin-booking-card__row">
                    <span>Guests</span>
                    <span>{guestsSummary(booking)}</span>
                  </div>
                  <Link
                    to={`/admin/bookings/${booking.id}`}
                    className="admin-btn admin-btn--outline admin-booking-card__view"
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

export default AdminBookings
