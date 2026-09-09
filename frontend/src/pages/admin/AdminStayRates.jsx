import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal'
import { useAdminAuth } from '../../context/useAdminAuth'
import {
  createStayRate,
  deleteStayRate,
  getStayRates,
  previewStayPrice,
  updateStayRate,
  updateStayRateStatus,
} from '../../services/adminApi'
import { formatAdminDate } from '../../utils/adminFormatters'
import { formatCurrencyINR } from '../../utils/formatCurrency'
import './AdminStayRates.css'

const initialRateForm = { name: '', startDate: '', endDate: '', nightlyPrice: '', priority: '0', isActive: true }

function validateRateForm(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Rate name is required.'
  if (!values.startDate) errors.startDate = 'Start date is required.'
  if (!values.endDate) errors.endDate = 'End date is required.'
  if (values.startDate && values.endDate && values.endDate < values.startDate) {
    errors.endDate = 'End date must be on or after the start date.'
  }
  const nightlyPrice = Number(values.nightlyPrice)
  if (values.nightlyPrice === '' || !Number.isFinite(nightlyPrice) || nightlyPrice <= 0) {
    errors.nightlyPrice = 'Nightly price must be a positive amount.'
  }
  if (values.priority !== '' && !Number.isInteger(Number(values.priority))) {
    errors.priority = 'Priority must be a whole number.'
  }
  return errors
}

function AdminStayRates() {
  const { id } = useParams()
  const { logout } = useAdminAuth()

  const [stay, setStay] = useState(null)
  const [rates, setRates] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const [editingRate, setEditingRate] = useState(null) // null = closed, {} = new, {...rate} = editing
  const [rateForm, setRateForm] = useState(initialRateForm)
  const [rateFormErrors, setRateFormErrors] = useState({})
  const [isSavingRate, setIsSavingRate] = useState(false)
  const [rateFormError, setRateFormError] = useState('')

  const [previewCheckIn, setPreviewCheckIn] = useState('')
  const [previewCheckOut, setPreviewCheckOut] = useState('')
  const [previewResult, setPreviewResult] = useState(null)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [previewError, setPreviewError] = useState('')

  const loadRates = async () => {
    setIsLoading(true)
    setError('')
    try {
      const data = await getStayRates(id)
      setStay(data.stay)
      setRates(data.rates)
    } catch (err) {
      if (err.status === 401) return logout()
      setError(err.status === 404 ? 'This stay could not be found.' : 'Unable to load rates. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadRates()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    if (!successMessage) return undefined
    const timer = setTimeout(() => setSuccessMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [successMessage])

  const openAddRate = () => {
    setEditingRate({})
    setRateForm(initialRateForm)
    setRateFormErrors({})
    setRateFormError('')
  }

  const openEditRate = (rate) => {
    setEditingRate(rate)
    setRateForm({
      name: rate.name,
      startDate: rate.startDate,
      endDate: rate.endDate,
      nightlyPrice: String(rate.nightlyPrice),
      priority: String(rate.priority),
      isActive: rate.isActive,
    })
    setRateFormErrors({})
    setRateFormError('')
  }

  const closeRateForm = () => {
    setEditingRate(null)
  }

  const handleRateFieldChange = (field, value) => {
    setRateForm((previous) => ({ ...previous, [field]: value }))
    setRateFormErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    if (rateFormError) setRateFormError('')
  }

  const handleSaveRate = async () => {
    const validationErrors = validateRateForm(rateForm)
    setRateFormErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setIsSavingRate(true)
    setRateFormError('')
    try {
      const payload = {
        name: rateForm.name.trim(),
        startDate: rateForm.startDate,
        endDate: rateForm.endDate,
        nightlyPrice: Number(rateForm.nightlyPrice),
        priority: rateForm.priority === '' ? 0 : Number(rateForm.priority),
        isActive: rateForm.isActive,
      }
      if (editingRate?.id) {
        await updateStayRate(id, editingRate.id, payload)
        setSuccessMessage('Rate updated successfully.')
      } else {
        await createStayRate(id, payload)
        setSuccessMessage('Rate created successfully.')
      }
      setEditingRate(null)
      await loadRates()
    } catch (err) {
      if (err.status === 401) return logout()
      setRateFormError(err.message || 'Unable to save this rate. Please try again.')
    } finally {
      setIsSavingRate(false)
    }
  }

  const handleToggleRateStatus = async (rate) => {
    setUpdatingId(rate.id)
    setError('')
    try {
      await updateStayRateStatus(id, rate.id, !rate.isActive)
      setSuccessMessage('Rate status updated.')
      await loadRates()
    } catch (err) {
      if (err.status === 401) return logout()
      setError(err.message || 'Unable to update this rate. Please try again.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteStayRate(id, deleteTarget.id)
      setSuccessMessage('Rate deleted successfully.')
      setDeleteTarget(null)
      await loadRates()
    } catch (err) {
      if (err.status === 401) return logout()
      setError(err.message || 'Unable to delete this rate. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handlePreview = async (event) => {
    event.preventDefault()
    if (!previewCheckIn || !previewCheckOut) {
      setPreviewError('Select both a check-in and check-out date.')
      return
    }
    setIsPreviewing(true)
    setPreviewError('')
    setPreviewResult(null)
    try {
      const result = await previewStayPrice(id, previewCheckIn, previewCheckOut)
      setPreviewResult(result)
    } catch (err) {
      if (err.status === 401) return logout()
      setPreviewError(err.message || 'Unable to calculate a preview right now.')
    } finally {
      setIsPreviewing(false)
    }
  }

  return (
    <div>
      <Link to="/admin/stays" className="admin-back-link">
        <ArrowLeft size={16} strokeWidth={1.75} />
        Back to Stay Management
      </Link>

      <div className="admin-page-header">
        <div>
          <h1>Rates{stay ? ` — ${stay.name}` : ''}</h1>
          <p>Manage seasonal and special pricing for this stay.</p>
        </div>
      </div>

      {successMessage && <p className="admin-success-banner">{successMessage}</p>}
      {error && <p className="admin-error-banner">{error}</p>}

      {isLoading && (
        <div className="admin-state">
          <div className="admin-spinner" aria-hidden="true" />
          <p>Loading rates…</p>
        </div>
      )}

      {!isLoading && stay && !stay.pricingEnabled && (
        <div className="admin-state">
          <p className="admin-state__title">Pricing is not enabled for this stay.</p>
          <p>Turn on &ldquo;Enable Pricing&rdquo; on the stay form to set a base price and manage seasonal rates.</p>
          <Link to={`/admin/stays/${id}/edit`} className="admin-btn admin-btn--primary">
            Edit Stay
          </Link>
        </div>
      )}

      {!isLoading && stay && stay.pricingEnabled && (
        <>
          <section className="admin-detail-card admin-rates__summary">
            <h2>Base Pricing</h2>
            <dl className="admin-detail-list">
              <div>
                <dt>Base Rate</dt>
                <dd>{formatCurrencyINR(stay.basePrice) || '—'} / night</dd>
              </div>
              <div>
                <dt>Weekend Rate</dt>
                <dd>{stay.weekendPrice ? `${formatCurrencyINR(stay.weekendPrice)} / night` : 'Same as base'}</dd>
              </div>
              <div>
                <dt>Tax</dt>
                <dd>{stay.taxPercentage !== null ? `${stay.taxPercentage}%` : 'Not configured'}</dd>
              </div>
            </dl>
            <Link to={`/admin/stays/${id}/edit`} className="admin-btn admin-btn--outline admin-rates__edit-base">
              Edit Base Pricing
            </Link>
          </section>

          <div className="admin-page-header admin-rates__section-header">
            <div>
              <h2>Seasonal / Special Rates</h2>
              <p>Use special rates for selected date ranges such as holidays or peak periods.</p>
            </div>
            <button type="button" className="admin-btn admin-btn--primary" onClick={openAddRate}>
              Add Special Rate
            </button>
          </div>

          {rates.length === 0 ? (
            <div className="admin-state">
              <p className="admin-state__title">No special rates yet.</p>
            </div>
          ) : (
            <>
              <div className="admin-table-wrapper admin-rates__table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Nightly Price</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rates.map((rate) => (
                      <tr key={rate.id}>
                        <td>{rate.name}</td>
                        <td>{formatAdminDate(rate.startDate)}</td>
                        <td>{formatAdminDate(rate.endDate)}</td>
                        <td>{formatCurrencyINR(rate.nightlyPrice)}</td>
                        <td>{rate.priority}</td>
                        <td>
                          <span
                            className={`admin-status-pill ${
                              rate.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                            }`}
                          >
                            {rate.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-btn admin-btn--outline admin-btn--sm"
                              onClick={() => openEditRate(rate)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn--outline admin-btn--sm"
                              disabled={updatingId === rate.id}
                              onClick={() => handleToggleRateStatus(rate)}
                            >
                              {rate.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn--danger admin-btn--sm"
                              onClick={() => setDeleteTarget(rate)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="admin-rates__cards">
                {rates.map((rate) => (
                  <div className="admin-rate-card" key={rate.id}>
                    <div className="admin-rate-card__header">
                      <span className="admin-rate-card__name">{rate.name}</span>
                      <span
                        className={`admin-status-pill ${
                          rate.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                        }`}
                      >
                        {rate.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="admin-rate-card__row">
                      <span>Dates</span>
                      <span>
                        {formatAdminDate(rate.startDate)} – {formatAdminDate(rate.endDate)}
                      </span>
                    </div>
                    <div className="admin-rate-card__row">
                      <span>Nightly Price</span>
                      <span>{formatCurrencyINR(rate.nightlyPrice)}</span>
                    </div>
                    <div className="admin-rate-card__row">
                      <span>Priority</span>
                      <span>{rate.priority}</span>
                    </div>
                    <div className="admin-rate-card__actions">
                      <button type="button" className="admin-btn admin-btn--outline admin-btn--sm" onClick={() => openEditRate(rate)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--outline admin-btn--sm"
                        disabled={updatingId === rate.id}
                        onClick={() => handleToggleRateStatus(rate)}
                      >
                        {rate.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button type="button" className="admin-btn admin-btn--danger admin-btn--sm" onClick={() => setDeleteTarget(rate)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <section className="admin-detail-card admin-rates__preview">
            <h2>Price Preview</h2>
            <p className="admin-detail-hint">
              Verify exactly what a guest would see before real dates go live.
            </p>
            <form className="admin-rates__preview-form" onSubmit={handlePreview}>
              <div className="admin-field">
                <label htmlFor="preview-check-in">Check-in</label>
                <input
                  type="date"
                  id="preview-check-in"
                  value={previewCheckIn}
                  onChange={(event) => setPreviewCheckIn(event.target.value)}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="preview-check-out">Check-out</label>
                <input
                  type="date"
                  id="preview-check-out"
                  value={previewCheckOut}
                  onChange={(event) => setPreviewCheckOut(event.target.value)}
                />
              </div>
              <button type="submit" className="admin-btn admin-btn--primary" disabled={isPreviewing}>
                {isPreviewing ? 'Calculating...' : 'Preview Price'}
              </button>
            </form>

            {previewError && <p className="admin-error-banner">{previewError}</p>}

            {previewResult && !previewResult.pricingAvailable && (
              <p className="admin-detail-message">{previewResult.message}</p>
            )}

            {previewResult?.pricingAvailable && (
              <div className="admin-rates__preview-result">
                <dl className="admin-detail-list">
                  <div>
                    <dt>Nights</dt>
                    <dd>{previewResult.nights}</dd>
                  </div>
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{formatCurrencyINR(previewResult.subtotal)}</dd>
                  </div>
                  <div>
                    <dt>Tax</dt>
                    <dd>
                      {previewResult.taxPercentage !== null
                        ? `${formatCurrencyINR(previewResult.taxAmount)} (${previewResult.taxPercentage}%)`
                        : 'Not configured'}
                    </dd>
                  </div>
                  <div>
                    <dt>Estimated Total</dt>
                    <dd>{formatCurrencyINR(previewResult.estimatedTotal)}</dd>
                  </div>
                </dl>

                <table className="admin-table admin-rates__breakdown-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Rate</th>
                      <th>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewResult.nightlyBreakdown.map((night) => (
                      <tr key={night.date}>
                        <td>{formatAdminDate(night.date)}</td>
                        <td>{formatCurrencyINR(night.rate)}</td>
                        <td>
                          {night.rateType === 'seasonal' ? night.rateName : night.rateType}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {editingRate !== null && (
        <div className="admin-modal-overlay" onClick={closeRateForm}>
          <div
            className="admin-modal admin-rate-modal"
            role="dialog"
            aria-modal="true"
            aria-label={editingRate.id ? 'Edit Rate' : 'Add Special Rate'}
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="admin-modal__title">{editingRate.id ? 'Edit Rate' : 'Add Special Rate'}</h3>

            {rateFormError && <p className="admin-error-banner">{rateFormError}</p>}

            <div className="admin-field">
              <label htmlFor="rate-name">Rate Name *</label>
              <input
                type="text"
                id="rate-name"
                placeholder="e.g. Christmas Week"
                value={rateForm.name}
                onChange={(event) => handleRateFieldChange('name', event.target.value)}
                aria-invalid={Boolean(rateFormErrors.name)}
              />
              {rateFormErrors.name && <span className="admin-field__error">{rateFormErrors.name}</span>}
            </div>

            <div className="admin-field-row">
              <div className="admin-field">
                <label htmlFor="rate-start-date">Start Date *</label>
                <input
                  type="date"
                  id="rate-start-date"
                  value={rateForm.startDate}
                  onChange={(event) => handleRateFieldChange('startDate', event.target.value)}
                  aria-invalid={Boolean(rateFormErrors.startDate)}
                />
                {rateFormErrors.startDate && <span className="admin-field__error">{rateFormErrors.startDate}</span>}
              </div>
              <div className="admin-field">
                <label htmlFor="rate-end-date">End Date *</label>
                <input
                  type="date"
                  id="rate-end-date"
                  value={rateForm.endDate}
                  onChange={(event) => handleRateFieldChange('endDate', event.target.value)}
                  aria-invalid={Boolean(rateFormErrors.endDate)}
                />
                {rateFormErrors.endDate && <span className="admin-field__error">{rateFormErrors.endDate}</span>}
              </div>
            </div>

            <div className="admin-field-row">
              <div className="admin-field">
                <label htmlFor="rate-nightly-price">Nightly Price (₹) *</label>
                <input
                  type="number"
                  id="rate-nightly-price"
                  min="0.01"
                  step="0.01"
                  value={rateForm.nightlyPrice}
                  onChange={(event) => handleRateFieldChange('nightlyPrice', event.target.value)}
                  aria-invalid={Boolean(rateFormErrors.nightlyPrice)}
                />
                {rateFormErrors.nightlyPrice && <span className="admin-field__error">{rateFormErrors.nightlyPrice}</span>}
              </div>
              <div className="admin-field">
                <label htmlFor="rate-priority">Priority</label>
                <input
                  type="number"
                  id="rate-priority"
                  value={rateForm.priority}
                  onChange={(event) => handleRateFieldChange('priority', event.target.value)}
                  aria-invalid={Boolean(rateFormErrors.priority)}
                />
                <span className="admin-field__hint">Higher priority wins when rates overlap.</span>
                {rateFormErrors.priority && <span className="admin-field__error">{rateFormErrors.priority}</span>}
              </div>
            </div>

            <label className="admin-toggle admin-rate-modal__toggle">
              <input
                type="checkbox"
                checked={rateForm.isActive}
                onChange={(event) => handleRateFieldChange('isActive', event.target.checked)}
              />
              <span className="admin-toggle__track" aria-hidden="true" />
              <span className="admin-toggle__label">Active</span>
            </label>

            <div className="admin-modal__actions">
              <button type="button" className="admin-btn admin-btn--outline" onClick={closeRateForm} disabled={isSavingRate}>
                Cancel
              </button>
              <button type="button" className="admin-btn admin-btn--primary" onClick={handleSaveRate} disabled={isSavingRate}>
                {isSavingRate ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          title="Delete this rate?"
          message={`"${deleteTarget.name}" will be removed permanently. This cannot be undone.`}
          isDeleting={isDeleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default AdminStayRates
