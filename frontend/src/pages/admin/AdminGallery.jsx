import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal'
import { useAdminAuth } from '../../context/useAdminAuth'
import { deleteGalleryItem, getAdminGallery, updateGalleryItemStatus } from '../../services/adminApi'
import { formatCategoryLabel, galleryFilterOptions } from '../../utils/galleryCategories'
import './AdminGallery.css'

function AdminGallery() {
  const { logout } = useAdminAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [images, setImages] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState(location.state?.message || '')
  const [categoryFilter, setCategoryFilter] = useState('all')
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
        const data = await getAdminGallery()
        if (!cancelled) setImages(data)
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

  const filteredImages =
    categoryFilter === 'all' ? images : images.filter((item) => item.category === categoryFilter)

  const handleToggleStatus = async (item) => {
    setUpdatingId(item.id)
    setError('')
    try {
      const updated = await updateGalleryItemStatus(item.id, !item.isActive)
      setImages((prev) => prev.map((image) => (image.id === item.id ? updated : image)))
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
      await deleteGalleryItem(deleteTarget.id)
      setImages((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setSuccessMessage('Gallery image deleted successfully.')
      setDeleteTarget(null)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError('Unable to delete this image. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Gallery Management</h1>
          <p>Manage the photos shown in the Diamond Hill Resort gallery.</p>
        </div>
        <Link to="/admin/gallery/new" className="admin-btn admin-btn--primary">
          Add Image
        </Link>
      </div>

      <div className="admin-gallery__filters" role="group" aria-label="Filter by category">
        {galleryFilterOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`admin-gallery__filter-pill ${
              categoryFilter === option.value ? 'admin-gallery__filter-pill--active' : ''
            }`}
            onClick={() => setCategoryFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {error && <p className="admin-error-banner">{error}</p>}
      {successMessage && <p className="admin-success-banner">{successMessage}</p>}

      {!isLoading && filteredImages.length === 0 && (
        <div className="admin-state">
          <p className="admin-state__title">
            {images.length === 0 ? 'No gallery images added yet.' : 'No images in this category.'}
          </p>
          {images.length === 0 && (
            <Link to="/admin/gallery/new" className="admin-btn admin-btn--primary">
              Add Your First Image
            </Link>
          )}
        </div>
      )}

      <div className="admin-gallery-grid">
        {isLoading &&
          Array.from({ length: 6 }, (_, index) => (
            <div className="admin-gallery-item admin-gallery-item--skeleton" key={index} />
          ))}

        {!isLoading &&
          filteredImages.map((item) => (
            <div className="admin-gallery-item" key={item.id}>
              <div className="admin-gallery-item__media">
                <img src={item.imageUrl} alt={item.altText || item.title} loading="lazy" />
                {item.isFeatured && (
                  <span className="admin-gallery-item__featured">
                    <Star size={12} strokeWidth={1.5} />
                    Featured
                  </span>
                )}
                <span
                  className={`admin-status-pill admin-gallery-item__status ${
                    item.isActive ? 'admin-status-pill--active' : 'admin-status-pill--inactive'
                  }`}
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="admin-gallery-item__body">
                <span className="admin-gallery-item__title">{item.title}</span>
                <span className="admin-gallery-item__category">
                  {formatCategoryLabel(item.category)}
                </span>
                <div className="admin-row-actions">
                  <Link
                    to={`/admin/gallery/${item.id}/edit`}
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
              </div>
            </div>
          ))}
      </div>

      {deleteTarget && (
        <DeleteConfirmModal
          title="Delete this image?"
          message={`"${deleteTarget.title}" will be removed permanently. This cannot be undone.`}
          isDeleting={isDeleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default AdminGallery
