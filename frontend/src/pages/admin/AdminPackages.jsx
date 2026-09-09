import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal'
import { useAdminAuth } from '../../context/useAdminAuth'
import { deletePackage, getAdminPackages, updatePackageStatus } from '../../services/adminApi'
import { formatAdminDate } from '../../utils/adminFormatters'
import { formatCurrencyINR } from '../../utils/formatCurrency'
import './AdminExperiences.css'

function AdminPackages() {
  const { logout } = useAdminAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [packages, setPackages] = useState([])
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
        const data = await getAdminPackages()
        if (!cancelled) setPackages(data)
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

  const handleToggleStatus = async (pkg) => {
    setUpdatingId(pkg.id)
    setError('')
    try {
      const updated = await updatePackageStatus(pkg.id, !pkg.isActive)
      setPackages((prev) => prev.map((item) => (item.id === pkg.id ? updated : item)))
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
      await deletePackage(deleteTarget.id)
      setPackages((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setSuccessMessage('Package deleted successfully.')
      setDeleteTarget(null)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError('Unable to delete this package. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  const formatPrice = (pkg) => {
    if (pkg.price === null) return '—'
    return pkg.priceLabel ? `${formatCurrencyINR(pkg.price)} ${pkg.priceLabel}` : formatCurrencyINR(pkg.price)
  }

  const formatValidity = (pkg) => {
    if (!pkg.validFrom && !pkg.validUntil) return 'Always available'
    return `${formatAdminDate(pkg.validFrom)} – ${formatAdminDate(pkg.validUntil)}`
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Packages</h1>
          <p>Manage resort packages and offers shown on the website.</p>
        </div>
        <Link to="/admin/packages/new" className="admin-btn admin-btn--primary">
          Add Package
        </Link>
      </div>

      {error && <p className="admin-error-banner">{error}</p>}
      {successMessage && <p className="admin-success-banner">{successMessage}</p>}

      {!isLoading && packages.length === 0 && !error && (
        <div className="admin-state">
          <p className="admin-state__title">No packages added yet.</p>
          <Link to="/admin/packages/new" className="admin-btn admin-btn--primary">
            Add Your First Package
          </Link>
        </div>
      )}

      {(isLoading || packages.length > 0) && (
        <>
          <div className="admin-table-wrapper admin-content-table__table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Validity</th>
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
                  packages.map((pkg) => (
                    <tr key={pkg.id}>
                      <td>
                        <div className="admin-content-table__thumb">
                          {pkg.imageUrl && <img src={pkg.imageUrl} alt={pkg.name} loading="lazy" />}
                        </div>
                      </td>
                      <td>
                        <span className="admin-table__primary">{pkg.name}</span>
                        <span className="admin-table__secondary">/{pkg.slug}</span>
                      </td>
                      <td>{formatPrice(pkg)}</td>
                      <td>{formatValidity(pkg)}</td>
                      <td>
                        {pkg.isFeatured ? (
                          <Star size={16} strokeWidth={1.5} className="admin-content-table__featured-icon" />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span
                          className={`admin-status-pill ${
                            pkg.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                          }`}
                        >
                          {pkg.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{pkg.sortOrder}</td>
                      <td>
                        <div className="admin-row-actions">
                          <Link to={`/admin/packages/${pkg.id}/edit`} className="admin-btn admin-btn--outline admin-btn--sm">
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="admin-btn admin-btn--outline admin-btn--sm"
                            disabled={updatingId === pkg.id}
                            onClick={() => handleToggleStatus(pkg)}
                          >
                            {pkg.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            onClick={() => setDeleteTarget(pkg)}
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
              packages.map((pkg) => (
                <div className="admin-content-card" key={pkg.id}>
                  <div className="admin-content-card__media">
                    {pkg.imageUrl && <img src={pkg.imageUrl} alt={pkg.name} loading="lazy" />}
                  </div>
                  <div className="admin-content-card__body">
                    <div className="admin-content-card__header">
                      <span className="admin-content-card__name">{pkg.name}</span>
                      <span
                        className={`admin-status-pill ${
                          pkg.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                        }`}
                      >
                        {pkg.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="admin-content-card__meta">
                      <span>{formatPrice(pkg)}</span>
                      <span>{pkg.isFeatured ? 'Featured' : 'Not featured'}</span>
                    </div>
                    <Link to={`/admin/packages/${pkg.id}/edit`} className="admin-btn admin-btn--outline admin-content-card__edit">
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
          title="Delete this package?"
          message={`"${deleteTarget.name}" will be removed permanently. This cannot be undone.`}
          isDeleting={isDeleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default AdminPackages
