import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useAdminAuth } from '../../context/useAdminAuth'
import {
  deleteStayAvailabilityOverride,
  getAdminStay,
  getAdminStayAvailability,
  updateStayAvailabilityOverride,
} from '../../services/adminApi'
import './AdminStayAvailability.css'

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function pad(value) {
  return String(value).padStart(2, '0')
}

function toIsoDate(year, monthIndex, day) {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`
}

function daysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()
}

// A 7-column grid of ISO date strings (or null for the leading/trailing
// blanks needed to align the 1st of the month to its real weekday).
function buildMonthGrid(year, monthIndex) {
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay()
  const total = daysInMonth(year, monthIndex)
  const cells = []
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null)
  for (let day = 1; day <= total; day += 1) cells.push(toIsoDate(year, monthIndex, day))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

function getDayState(day) {
  if (!day) return 'unknown'
  if (day.isClosed) return 'closed'
  if (day.availableUnits === 0) return 'full'
  if (day.totalUnits && day.availableUnits <= Math.max(1, Math.ceil(day.totalUnits * 0.25))) return 'low'
  return 'available'
}

function formatDayHeading(dateStr) {
  const date = new Date(`${dateStr}T00:00:00Z`)
  return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

function AdminStayAvailability() {
  const { id } = useParams()
  const { logout } = useAdminAuth()

  const [stay, setStay] = useState(null)
  const [isLoadingStay, setIsLoadingStay] = useState(true)
  const [stayError, setStayError] = useState('')

  const today = useMemo(() => new Date(), [])
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const [daysByDate, setDaysByDate] = useState({})
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(true)
  const [calendarError, setCalendarError] = useState('')

  const [editingDate, setEditingDate] = useState(null)
  const [formIsClosed, setFormIsClosed] = useState(false)
  const [formAvailableUnits, setFormAvailableUnits] = useState('')
  const [formNote, setFormNote] = useState('')
  const [isSavingOverride, setIsSavingOverride] = useState(false)
  const [modalError, setModalError] = useState('')
  const [modalWarning, setModalWarning] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setIsLoadingStay(true)
      setStayError('')
      try {
        const data = await getAdminStay(id)
        if (!cancelled) setStay(data)
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) return logout()
        setStayError(err.status === 404 ? 'This stay could not be found.' : 'Unable to load this stay.')
      } finally {
        if (!cancelled) setIsLoadingStay(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id, logout])

  useEffect(() => {
    if (!stay?.inventoryEnabled) return undefined
    let cancelled = false
    async function load() {
      setIsLoadingCalendar(true)
      setCalendarError('')
      try {
        const from = toIsoDate(viewYear, viewMonth, 1)
        const to = toIsoDate(viewYear, viewMonth, daysInMonth(viewYear, viewMonth))
        const result = await getAdminStayAvailability(id, from, to)
        if (cancelled) return
        const map = {}
        for (const day of result.days) map[day.date] = day
        setDaysByDate(map)
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) return logout()
        setCalendarError(err.message || 'Unable to load the availability calendar.')
      } finally {
        if (!cancelled) setIsLoadingCalendar(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id, viewYear, viewMonth, stay?.inventoryEnabled, logout])

  useEffect(() => {
    if (!successMessage) return undefined
    const timer = setTimeout(() => setSuccessMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [successMessage])

  const goToPreviousMonth = () => {
    setViewMonth((month) => {
      if (month === 0) {
        setViewYear((year) => year - 1)
        return 11
      }
      return month - 1
    })
  }

  const goToNextMonth = () => {
    setViewMonth((month) => {
      if (month === 11) {
        setViewYear((year) => year + 1)
        return 0
      }
      return month + 1
    })
  }

  const openDayEditor = (dateStr) => {
    const day = daysByDate[dateStr]
    setEditingDate(dateStr)
    setFormIsClosed(Boolean(day?.isClosed))
    setFormAvailableUnits(day?.isOverridden && day.baseUnits !== null ? String(day.baseUnits) : '')
    setFormNote(day?.note || '')
    setModalError('')
    setModalWarning('')
  }

  const closeDayEditor = () => {
    setEditingDate(null)
    setModalError('')
    setModalWarning('')
  }

  const handleSaveOverride = async () => {
    setIsSavingOverride(true)
    setModalError('')
    setModalWarning('')
    try {
      const payload = {
        isClosed: formIsClosed,
        availableUnits: formIsClosed || formAvailableUnits === '' ? null : Number(formAvailableUnits),
        note: formNote.trim(),
      }
      const result = await updateStayAvailabilityOverride(id, editingDate, payload)
      if (result.affectedConfirmedBookings > 0) {
        setModalWarning(
          `This date has ${result.affectedConfirmedBookings} confirmed booking${result.affectedConfirmedBookings === 1 ? '' : 's'}. They have NOT been cancelled — contact the guest(s) directly if this affects their stay.`,
        )
      }
      const refreshed = await getAdminStayAvailability(
        id,
        toIsoDate(viewYear, viewMonth, 1),
        toIsoDate(viewYear, viewMonth, daysInMonth(viewYear, viewMonth)),
      )
      const map = {}
      for (const day of refreshed.days) map[day.date] = day
      setDaysByDate(map)
      setSuccessMessage('Availability override saved.')
      if (!result.affectedConfirmedBookings) setEditingDate(null)
    } catch (err) {
      if (err.status === 401) return logout()
      setModalError(err.message || 'Unable to save this override. Please try again.')
    } finally {
      setIsSavingOverride(false)
    }
  }

  const handleRemoveOverride = async () => {
    setIsSavingOverride(true)
    setModalError('')
    try {
      await deleteStayAvailabilityOverride(id, editingDate)
      const refreshed = await getAdminStayAvailability(
        id,
        toIsoDate(viewYear, viewMonth, 1),
        toIsoDate(viewYear, viewMonth, daysInMonth(viewYear, viewMonth)),
      )
      const map = {}
      for (const day of refreshed.days) map[day.date] = day
      setDaysByDate(map)
      setSuccessMessage('Override removed — this date now uses the stay’s normal inventory.')
      setEditingDate(null)
    } catch (err) {
      if (err.status === 401) return logout()
      setModalError(err.message || 'Unable to remove this override. Please try again.')
    } finally {
      setIsSavingOverride(false)
    }
  }

  const grid = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth])
  const editingDay = editingDate ? daysByDate[editingDate] : null
  const hasExistingOverride = Boolean(editingDay?.isOverridden || editingDay?.isClosed)

  return (
    <div>
      <Link to="/admin/stays" className="admin-back-link">
        <ArrowLeft size={16} strokeWidth={1.75} />
        Back to Stay Management
      </Link>

      <div className="admin-page-header">
        <div>
          <h1>Availability{stay ? ` — ${stay.name}` : ''}</h1>
          <p>Manage the day-by-day inventory calendar for this stay.</p>
        </div>
      </div>

      {successMessage && <p className="admin-success-banner">{successMessage}</p>}

      {isLoadingStay && (
        <div className="admin-state">
          <div className="admin-spinner" aria-hidden="true" />
          <p>Loading stay…</p>
        </div>
      )}

      {!isLoadingStay && stayError && (
        <div className="admin-state">
          <p className="admin-state__title">{stayError}</p>
        </div>
      )}

      {!isLoadingStay && !stayError && stay && !stay.inventoryEnabled && (
        <div className="admin-state">
          <p className="admin-state__title">Inventory management is not enabled for this Stay.</p>
          <p>Turn on &ldquo;Manage Inventory&rdquo; on the stay form to unlock a live availability calendar.</p>
          <Link to={`/admin/stays/${id}/edit`} className="admin-btn admin-btn--primary">
            Edit Stay
          </Link>
        </div>
      )}

      {!isLoadingStay && !stayError && stay && stay.inventoryEnabled && (
        <div className="availability-calendar">
          <div className="availability-calendar__nav">
            <button type="button" className="admin-btn admin-btn--outline admin-btn--sm" onClick={goToPreviousMonth}>
              <ChevronLeft size={16} strokeWidth={1.75} />
              Previous Month
            </button>
            <span className="availability-calendar__month">
              {MONTH_LABELS[viewMonth]} {viewYear}
            </span>
            <button type="button" className="admin-btn admin-btn--outline admin-btn--sm" onClick={goToNextMonth}>
              Next Month
              <ChevronRight size={16} strokeWidth={1.75} />
            </button>
          </div>

          <div className="availability-calendar__legend">
            <span className="availability-legend-item availability-legend-item--available">Available</span>
            <span className="availability-legend-item availability-legend-item--low">Low Availability</span>
            <span className="availability-legend-item availability-legend-item--full">Full</span>
            <span className="availability-legend-item availability-legend-item--closed">Closed</span>
            <span className="availability-legend-item availability-legend-item--override">Override</span>
          </div>

          {calendarError && <p className="admin-error-banner">{calendarError}</p>}

          <div className="availability-calendar__grid">
            {WEEKDAY_LABELS.map((label) => (
              <div className="availability-calendar__weekday" key={label}>
                {label}
              </div>
            ))}

            {isLoadingCalendar &&
              Array.from({ length: 35 }, (_, index) => (
                <div className="availability-day availability-day--skeleton" key={index} />
              ))}

            {!isLoadingCalendar &&
              grid.map((dateStr, index) => {
                if (!dateStr) return <div className="availability-day availability-day--empty" key={`blank-${index}`} />
                const day = daysByDate[dateStr]
                const state = getDayState(day)
                const dayNumber = Number(dateStr.slice(-2))
                return (
                  <button
                    type="button"
                    key={dateStr}
                    className={`availability-day availability-day--${state} ${day?.isOverridden ? 'availability-day--overridden' : ''}`}
                    onClick={() => openDayEditor(dateStr)}
                  >
                    <span className="availability-day__date">{dayNumber}</span>
                    {day?.isClosed ? (
                      <span className="availability-day__badge availability-day__badge--closed">Closed</span>
                    ) : (
                      <span className="availability-day__stats">
                        <span>Total: {day?.totalUnits ?? '—'}</span>
                        <span>Booked: {day?.occupiedUnits ?? '—'}</span>
                        <span>Available: {day?.availableUnits ?? '—'}</span>
                      </span>
                    )}
                    {day?.isOverridden && !day.isClosed && (
                      <span className="availability-day__badge availability-day__badge--override">Override</span>
                    )}
                  </button>
                )
              })}
          </div>
        </div>
      )}

      {editingDate && (
        <div className="admin-modal-overlay" onClick={closeDayEditor}>
          <div
            className="admin-modal availability-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Edit availability for ${editingDate}`}
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="admin-modal__title">{formatDayHeading(editingDate)}</h3>
            <p className="admin-field__hint">
              An override sets the TOTAL inventory for this date (before confirmed bookings are subtracted) —
              not the units remaining. Normal total for this stay: {stay?.totalUnits}.
            </p>

            {modalError && <p className="admin-error-banner">{modalError}</p>}
            {modalWarning && <p className="admin-error-banner">{modalWarning}</p>}

            <label className="admin-toggle availability-modal__toggle">
              <input
                type="checkbox"
                checked={formIsClosed}
                onChange={(event) => setFormIsClosed(event.target.checked)}
              />
              <span className="admin-toggle__track" aria-hidden="true" />
              <span className="admin-toggle__label">Closed (no availability this date)</span>
            </label>

            {!formIsClosed && (
              <div className="admin-field">
                <label htmlFor="availability-override-units">Available Units Override</label>
                <input
                  type="number"
                  id="availability-override-units"
                  min="0"
                  placeholder={`Default: ${stay?.totalUnits ?? ''}`}
                  value={formAvailableUnits}
                  onChange={(event) => setFormAvailableUnits(event.target.value)}
                />
                <span className="admin-field__hint">Leave blank to use the stay&rsquo;s normal total units.</span>
              </div>
            )}

            <div className="admin-field">
              <label htmlFor="availability-note">Admin Note</label>
              <textarea
                id="availability-note"
                rows={3}
                placeholder="e.g. Maintenance in one room"
                value={formNote}
                onChange={(event) => setFormNote(event.target.value)}
              />
              <span className="admin-field__hint">Private — never shown publicly.</span>
            </div>

            <div className="admin-modal__actions availability-modal__actions">
              {hasExistingOverride && (
                <button
                  type="button"
                  className="admin-btn admin-btn--danger"
                  onClick={handleRemoveOverride}
                  disabled={isSavingOverride}
                >
                  Remove Override
                </button>
              )}
              <button type="button" className="admin-btn admin-btn--outline" onClick={closeDayEditor} disabled={isSavingOverride}>
                Cancel
              </button>
              <button type="button" className="admin-btn admin-btn--primary" onClick={handleSaveOverride} disabled={isSavingOverride}>
                {isSavingOverride ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminStayAvailability
