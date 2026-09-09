import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal'
import { useAdminAuth } from '../../context/useAdminAuth'
import { deleteExperience, getAdminExperiences, updateExperienceStatus } from '../../services/adminApi'
import './AdminExperiences.css'

function AdminExperiences() {
  const { logout } = useAdminAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [experiences, setExperiences] = useState([])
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
        const data = await getAdminExperiences()
        if (!cancelled) setExperiences(data)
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

  const handleToggleStatus = async (experience) => {
    setUpdatingId(experience.id)
    setError('')
    try {
      const updated = await updateExperienceStatus(experience.id, !experience.isActive)
      setExperiences((prev) => prev.map((item) => (item.id === experience.id ? updated : item)))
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
      await deleteExperience(deleteTarget.id)
      setExperiences((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setSuccessMessage('Experience deleted successfully.')
      setDeleteTarget(null)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError('Unable to delete this experience. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Experiences</h1>
          <p>Manage the resort experiences and activities shown on the website.</p>
        </div>
        <Link to="/admin/experiences/new" className="admin-btn admin-btn--primary">
          Add Experience
        </Link>
      </div>

      {error && <p className="admin-error-banner">{error}</p>}
      {successMessage && <p className="admin-success-banner">{successMessage}</p>}

      {!isLoading && experiences.length === 0 && !error && (
        <div className="admin-state">
          <p className="admin-state__title">No experiences added yet.</p>
          <Link to="/admin/experiences/new" className="admin-btn admin-btn--primary">
            Add Your First Experience
          </Link>
        </div>
      )}

      {(isLoading || experiences.length > 0) && (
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
                  experiences.map((experience) => (
                    <tr key={experience.id}>
                      <td>
                        <div className="admin-content-table__thumb">
                          {experience.imageUrl && (
                            <img src={experience.imageUrl} alt={experience.title} loading="lazy" />
                          )}
                        </div>
                      </td>
                      <td>
                        <span className="admin-table__primary">{experience.title}</span>
                        <span className="admin-table__secondary">/{experience.slug}</span>
                      </td>
                      <td>
                        {experience.isFeatured ? (
                          <Star size={16} strokeWidth={1.5} className="admin-content-table__featured-icon" />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span
                          className={`admin-status-pill ${
                            experience.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                          }`}
                        >
                          {experience.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{experience.sortOrder}</td>
                      <td>
                        <div className="admin-row-actions">
                          <Link
                            to={`/admin/experiences/${experience.id}/edit`}
                            className="admin-btn admin-btn--outline admin-btn--sm"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="admin-btn admin-btn--outline admin-btn--sm"
                            disabled={updatingId === experience.id}
                            onClick={() => handleToggleStatus(experience)}
                          >
                            {experience.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            onClick={() => setDeleteTarget(experience)}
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
              experiences.map((experience) => (
                <div className="admin-content-card" key={experience.id}>
                  <div className="admin-content-card__media">
                    {experience.imageUrl && <img src={experience.imageUrl} alt={experience.title} loading="lazy" />}
                  </div>
                  <div className="admin-content-card__body">
                    <div className="admin-content-card__header">
                      <span className="admin-content-card__name">{experience.title}</span>
                      <span
                        className={`admin-status-pill ${
                          experience.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                        }`}
                      >
                        {experience.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="admin-content-card__meta">
                      <span>{experience.isFeatured ? 'Featured' : 'Not featured'}</span>
                      <span>Order {experience.sortOrder}</span>
                    </div>
                    <Link
                      to={`/admin/experiences/${experience.id}/edit`}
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
          title="Delete this experience?"
          message={`"${deleteTarget.title}" will be removed permanently. This cannot be undone.`}
          isDeleting={isDeleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default AdminExperiences
