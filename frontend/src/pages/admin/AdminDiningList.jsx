import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal'
import { useAdminAuth } from '../../context/useAdminAuth'
import { deleteDiningItem, getAdminDining, updateDiningStatus } from '../../services/adminApi'
import './AdminExperiences.css'

function AdminDiningList() {
  const { logout } = useAdminAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [diningItems, setDiningItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState(location.state?.message || '')
  const [updatingId, setUpdatingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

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
        const data = await getAdminDining()
        if (!cancelled) setDiningItems(data)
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

  const handleToggleStatus = async (item) => {
    setUpdatingId(item.id)
    setError('')
    try {
      const updated = await updateDiningStatus(item.id, !item.isActive)
      setDiningItems((prev) => prev.map((existing) => (existing.id === item.id ? updated : existing)))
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
      await deleteDiningItem(deleteTarget.id)
      setDiningItems((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setSuccessMessage('Dining item deleted successfully.')
      setDeleteTarget(null)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError('Unable to delete this dining item. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Dining</h1>
          <p>Manage the dining items shown on the Diamond Hill Resort website.</p>
        </div>
        <Link to="/admin/dining/new" className="admin-btn admin-btn--primary">
          Add Dining Item
        </Link>
      </div>

      {error && <p className="admin-error-banner">{error}</p>}
      {successMessage && <p className="admin-success-banner">{successMessage}</p>}

      {!isLoading && diningItems.length === 0 && !error && (
        <div className="admin-state">
          <p className="admin-state__title">No dining items added yet.</p>
          <Link to="/admin/dining/new" className="admin-btn admin-btn--primary">
            Add Your First Dining Item
          </Link>
        </div>
      )}

      {(isLoading || diningItems.length > 0) && (
        <>
          <div className="admin-table-wrapper admin-content-table__table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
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
                      <td colSpan={6}>
                        <div className="admin-skeleton" style={{ width: '100%', height: 18 }} />
                      </td>
                    </tr>
                  ))}

                {!isLoading &&
                  diningItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-content-table__thumb">
                          {item.imageUrl && <img src={item.imageUrl} alt={item.title} loading="lazy" />}
                        </div>
                      </td>
                      <td>
                        <span className="admin-table__primary">{item.title}</span>
                        <span className="admin-table__secondary">/{item.slug}</span>
                      </td>
                      <td>
                        {item.isFeatured ? (
                          <Star size={16} strokeWidth={1.5} className="admin-content-table__featured-icon" />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span
                          className={`admin-status-pill ${
                            item.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                          }`}
                        >
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{item.sortOrder}</td>
                      <td>
                        <div className="admin-row-actions">
                          <Link
                            to={`/admin/dining/${item.id}/edit`}
                            className="admin-btn admin-btn--outline admin-btn--sm"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="admin-btn admin-btn--outline admin-btn--sm"
                            disabled={updatingId === item.id}
                            onClick={() => handleToggleStatus(item)}
                          >
                            {item.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            onClick={() => setDeleteTarget(item)}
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

          <div className="admin-content-table__cards">
            {isLoading &&
              Array.from({ length: 3 }, (_, index) => (
                <div className="admin-content-card admin-content-card--skeleton" key={index} />
              ))}

            {!isLoading &&
              diningItems.map((item) => (
                <div className="admin-content-card" key={item.id}>
                  <div className="admin-content-card__media">
                    {item.imageUrl && <img src={item.imageUrl} alt={item.title} loading="lazy" />}
                  </div>
                  <div className="admin-content-card__body">
                    <div className="admin-content-card__header">
                      <span className="admin-content-card__name">{item.title}</span>
                      <span
                        className={`admin-status-pill ${
                          item.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="admin-content-card__meta">
                      <span>{item.isFeatured ? 'Featured' : 'Not featured'}</span>
                      <span>Order {item.sortOrder}</span>
                    </div>
                    <Link
                      to={`/admin/dining/${item.id}/edit`}
                      className="admin-btn admin-btn--outline admin-content-card__edit"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          title="Delete this dining item?"
          message={`"${deleteTarget.title}" will be removed permanently. This cannot be undone.`}
          isDeleting={isDeleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default AdminDiningList
