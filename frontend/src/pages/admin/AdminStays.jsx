import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal'
import { useAdminAuth } from '../../context/useAdminAuth'
import { deleteStay, getAdminStays, updateStayStatus } from '../../services/adminApi'
import './AdminStays.css'

function AdminStays() {
  const { logout } = useAdminAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [stays, setStays] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState(location.state?.message || '')
  const [updatingId, setUpdatingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Clear the flash message from navigation state so it doesn't reappear on refresh/back.
  useEffect(() => {
    if (location.state?.message) {
      navigate(location.pathname, { replace: true, state: {} })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const data = await getAdminStays()
        if (!cancelled) setStays(data)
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
  }, [logout])

  useEffect(() => {
    if (!successMessage) return undefined
    const timer = setTimeout(() => setSuccessMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [successMessage])

  const handleToggleStatus = async (stay) => {
    setUpdatingId(stay.id)
    setError('')
    try {
      const updated = await updateStayStatus(stay.id, !stay.isActive)
      setStays((prev) => prev.map((item) => (item.id === stay.id ? updated : item)))
      setSuccessMessage('Changes saved.')
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError('Unable to save changes. Please try again.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    setError('')
    try {
      await deleteStay(deleteTarget.id)
      setStays((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setSuccessMessage('Stay deleted successfully.')
      setDeleteTarget(null)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError('Unable to delete this stay. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Stay Management</h1>
          <p>Manage the rooms and stays shown on the Diamond Hill Resort website.</p>
        </div>
        <Link to="/admin/stays/new" className="admin-btn admin-btn--primary">
          Add Stay
        </Link>
      </div>

      {error && <p className="admin-error-banner">{error}</p>}
      {successMessage && <p className="admin-success-banner">{successMessage}</p>}

      {!isLoading && stays.length === 0 && !error && (
        <div className="admin-state">
          <p className="admin-state__title">No stays added yet.</p>
          <Link to="/admin/stays/new" className="admin-btn admin-btn--primary">
            Add Your First Stay
          </Link>
        </div>
      )}

      {(isLoading || stays.length > 0) && (
        <>
          <div className="admin-table-wrapper admin-stays__table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Guests</th>
                  <th>Featured</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading &&
                  Array.from({ length: 3 }, (_, index) => (
                    <tr key={index}>
                      <td colSpan={8}>
                        <div className="admin-skeleton" style={{ width: '100%', height: 18 }} />
                      </td>
                    </tr>
                  ))}

                {!isLoading &&
                  stays.map((stay) => (
                    <tr key={stay.id}>
                      <td>
                        <div className="admin-stays__thumb">
                          {stay.featuredImage && (
                            <img src={stay.featuredImage} alt={stay.name} loading="lazy" />
                          )}
                        </div>
                      </td>
                      <td>
                        <span className="admin-table__primary">{stay.name}</span>
                        <span className="admin-table__secondary">/{stay.slug}</span>
                      </td>
                      <td>{stay.stayType || '—'}</td>
                      <td>{stay.guestCapacity ?? '—'}</td>
                      <td>
                        {stay.isFeatured ? (
                          <Star size={16} strokeWidth={1.5} className="admin-stays__featured-icon" />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span
                          className={`admin-status-pill ${
                            stay.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                          }`}
                        >
                          {stay.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{stay.sortOrder}</td>
                      <td>
                        <div className="admin-row-actions">
                          <Link to={`/admin/stays/${stay.id}/edit`} className="admin-btn admin-btn--outline admin-btn--sm">
                            Edit
                          </Link>
                          <Link to={`/admin/stays/${stay.id}/availability`} className="admin-btn admin-btn--outline admin-btn--sm">
                            Availability
                          </Link>
                          <Link to={`/admin/stays/${stay.id}/rates`} className="admin-btn admin-btn--outline admin-btn--sm">
                            Rates
                          </Link>
                          <button
                            type="button"
                            className="admin-btn admin-btn--outline admin-btn--sm"
                            disabled={updatingId === stay.id}
                            onClick={() => handleToggleStatus(stay)}
                          >
                            {stay.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            onClick={() => setDeleteTarget(stay)}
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

          <div className="admin-stays__cards">
            {isLoading &&
              Array.from({ length: 3 }, (_, index) => (
                <div className="admin-stay-card admin-stay-card--skeleton" key={index} />
              ))}

            {!isLoading &&
              stays.map((stay) => (
                <div className="admin-stay-card" key={stay.id}>
                  <div className="admin-stay-card__media">
                    {stay.featuredImage && <img src={stay.featuredImage} alt={stay.name} loading="lazy" />}
                  </div>
                  <div className="admin-stay-card__body">
                    <div className="admin-stay-card__header">
                      <span className="admin-stay-card__name">{stay.name}</span>
                      <span
                        className={`admin-status-pill ${
                          stay.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                        }`}
                      >
                        {stay.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="admin-stay-card__meta">
                      <span>{stay.stayType || '—'}</span>
                      <span>{stay.guestCapacity ? `${stay.guestCapacity} Guests` : '—'}</span>
                    </div>
                    <div className="admin-stay-card__actions">
                      <Link
                        to={`/admin/stays/${stay.id}/edit`}
                        className="admin-btn admin-btn--outline admin-stay-card__edit"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/admin/stays/${stay.id}/availability`}
                        className="admin-btn admin-btn--outline admin-stay-card__edit"
                      >
                        Availability
                      </Link>
                      <Link
                        to={`/admin/stays/${stay.id}/rates`}
                        className="admin-btn admin-btn--outline admin-stay-card__edit"
                      >
                        Rates
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          title="Delete this stay?"
          message={`"${deleteTarget.name}" will be removed permanently. This cannot be undone.`}
          isDeleting={isDeleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default AdminStays
