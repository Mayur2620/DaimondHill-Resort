import { useEffect, useState } from 'react'
import {
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Hourglass,
  Inbox,
  PhoneCall,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../../components/admin/StatusBadge'
import { getBookings, getDashboardSummary, getEnquiries } from '../../services/adminApi'
import { formatAdminDate } from '../../utils/adminFormatters'
import './AdminDashboard.css'

const ENQUIRY_STAT_CONFIG = [
  { key: 'totalEnquiries', label: 'Total Enquiries', hint: 'All time', icon: Inbox },
  { key: 'newEnquiries', label: 'New', hint: 'Awaiting response', icon: Clock },
  { key: 'contactedEnquiries', label: 'Contacted', hint: 'In progress', icon: PhoneCall },
  { key: 'confirmedEnquiries', label: 'Confirmed', hint: 'Ready to host', icon: CheckCircle2 },
  { key: 'closedEnquiries', label: 'Closed', hint: 'Completed', icon: XCircle },
  { key: 'todayEnquiries', label: "Today's Enquiries", hint: 'Since midnight', icon: CalendarClock },
]

const BOOKING_STAT_CONFIG = [
  { key: 'totalBookings', label: 'Total Booking Requests', hint: 'All time', icon: CalendarCheck },
  { key: 'pendingBookings', label: 'Pending', hint: 'Awaiting review', icon: Hourglass },
  { key: 'confirmedBookings', label: 'Confirmed', hint: 'Ready to host', icon: BadgeCheck },
  { key: 'todayBookings', label: "Today's Requests", hint: 'Since midnight', icon: CalendarDays },
]

const RECENT_LIMIT = 6
const RECENT_BOOKINGS_LIMIT = 5

function AdminDashboard() {
  const [summary, setSummary] = useState(null)
  const [recentEnquiries, setRecentEnquiries] = useState([])
  const [recentBookings, setRecentBookings] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const [summaryData, enquiriesResult, bookingsResult] = await Promise.all([
          getDashboardSummary(),
          getEnquiries({ page: 1, limit: RECENT_LIMIT }),
          getBookings({ page: 1, limit: RECENT_BOOKINGS_LIMIT }),
        ])
        if (!cancelled) {
          setSummary(summaryData)
          setRecentEnquiries(enquiriesResult.data)
          setRecentBookings(bookingsResult.data)
        }
      } catch (err) {
        // A 401 is already handled globally (session cleared, redirected to login).
        if (!cancelled && err.status !== 401) setError(err.message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of bookings and guest enquiries at Diamond Hill Resort.</p>
        </div>
      </div>

      {error && <p className="admin-error-banner">{error}</p>}

      <div className="admin-stats">
        {isLoading
          ? Array.from({ length: 4 }, (_, index) => (
              <div className="admin-stat-card admin-stat-card--skeleton" key={index}>
                <div className="admin-skeleton" style={{ width: 32, height: 32, borderRadius: 8 }} />
                <div className="admin-skeleton" style={{ width: '50%', height: 26, marginTop: 12 }} />
                <div className="admin-skeleton" style={{ width: '70%', height: 12, marginTop: 10 }} />
              </div>
            ))
          : BOOKING_STAT_CONFIG.map(({ key, label, hint, icon: Icon }) => (
              <div className="admin-stat-card" key={key}>
                <Icon size={20} strokeWidth={1.5} className="admin-stat-card__icon" />
                <span className="admin-stat-card__value">{summary?.[key] ?? 0}</span>
                <span className="admin-stat-card__label">{label}</span>
                <span className="admin-stat-card__hint">{hint}</span>
              </div>
            ))}
      </div>

      <div className="admin-recent">
        <div className="admin-recent__header">
          <h2>Recent Booking Requests</h2>
          <Link to="/admin/bookings" className="admin-btn admin-btn--outline">
            View All Bookings
          </Link>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Guest</th>
                <th>Stay</th>
                <th>Dates</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: 3 }, (_, index) => (
                  <tr key={index}>
                    <td colSpan={6}>
                      <div className="admin-skeleton" style={{ width: '100%', height: 18 }} />
                    </td>
                  </tr>
                ))}

              {!isLoading && recentBookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="admin-table__empty">
                    No booking requests found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.bookingReference}</td>
                    <td>{booking.guestName}</td>
                    <td>{booking.stayName || '—'}</td>
                    <td>
                      {formatAdminDate(booking.checkIn)} – {formatAdminDate(booking.checkOut)}
                    </td>
                    <td>
                      <StatusBadge status={booking.status} />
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
      </div>

      <div className="admin-stats admin-stats--secondary">
        {isLoading
          ? Array.from({ length: 6 }, (_, index) => (
              <div className="admin-stat-card admin-stat-card--skeleton" key={index}>
                <div className="admin-skeleton" style={{ width: 32, height: 32, borderRadius: 8 }} />
                <div className="admin-skeleton" style={{ width: '50%', height: 26, marginTop: 12 }} />
                <div className="admin-skeleton" style={{ width: '70%', height: 12, marginTop: 10 }} />
              </div>
            ))
          : ENQUIRY_STAT_CONFIG.map(({ key, label, hint, icon: Icon }) => (
              <div className="admin-stat-card" key={key}>
                <Icon size={20} strokeWidth={1.5} className="admin-stat-card__icon" />
                <span className="admin-stat-card__value">{summary?.[key] ?? 0}</span>
                <span className="admin-stat-card__label">{label}</span>
                <span className="admin-stat-card__hint">{hint}</span>
              </div>
            ))}
      </div>

      <div className="admin-recent">
        <div className="admin-recent__header">
          <h2>Recent Enquiries</h2>
          <Link to="/admin/enquiries" className="admin-btn admin-btn--outline">
            View All Enquiries
          </Link>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Mobile</th>
                <th>Interested In</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: 4 }, (_, index) => (
                  <tr key={index}>
                    <td colSpan={6}>
                      <div className="admin-skeleton" style={{ width: '100%', height: 18 }} />
                    </td>
                  </tr>
                ))}

              {!isLoading && recentEnquiries.length === 0 && (
                <tr>
                  <td colSpan={6} className="admin-table__empty">
                    No enquiries found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                recentEnquiries.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>{enquiry.name}</td>
                    <td>{enquiry.mobile}</td>
                    <td>{enquiry.interestedIn || '—'}</td>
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
      </div>
    </div>
  )
}

export default AdminDashboard
