import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAdminAuth } from '../../context/useAdminAuth'
import { createGalleryItem, getAdminGalleryItem, updateGalleryItem, uploadGalleryImage } from '../../services/adminApi'
import { galleryCategoryOptions } from '../../utils/galleryCategories'
import './AdminGalleryForm.css'

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const initialFormState = { title: '', category: '', imageUrl: '', imagePublicId: '', altText: '', sortOrder: '0', isFeatured: false, isActive: true }

function validate(values, selectedImage, isEditing) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Title is required.'
  if (!values.category) errors.category = 'Please select a category.'
  if (!isEditing && !selectedImage && !values.imageUrl) errors.image = 'Please choose an image to upload.'
  if (values.sortOrder !== '' && !Number.isInteger(Number(values.sortOrder))) errors.sortOrder = 'Sort order must be a whole number.'
  return errors
}

function getClientImageError(file) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return 'Please upload a JPG, PNG or WebP image.'
  if (file.size > MAX_IMAGE_SIZE) return 'Image must be smaller than 5 MB.'
  return ''
}

function AdminGalleryForm() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const { logout } = useAdminAuth()
  const [values, setValues] = useState(initialFormState)
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [localPreviewUrl, setLocalPreviewUrl] = useState('')
  const localPreviewUrlRef = useRef('')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    return () => {
      if (localPreviewUrlRef.current) URL.revokeObjectURL(localPreviewUrlRef.current)
    }
  }, [])

  useEffect(() => {
    if (!isEditing) return undefined
    let cancelled = false
    async function load() {
      setIsLoading(true)
      setFormError('')
      try {
        const item = await getAdminGalleryItem(id)
        if (!cancelled) {
          setValues({
            title: item.title || '', category: item.category || '', imageUrl: item.imageUrl || '',
            imagePublicId: item.imagePublicId || '', altText: item.altText || '',
            sortOrder: String(item.sortOrder ?? 0), isFeatured: Boolean(item.isFeatured), isActive: Boolean(item.isActive),
          })
        }
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) logout()
        else setFormError(err.status === 404 ? 'This gallery image could not be found.' : 'Unable to load this image. Please try again.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id, isEditing, logout])

  const handleChange = (field, value) => {
    setValues((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    if (formError) setFormError('')
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const error = getClientImageError(file)
    if (error) {
      setErrors((previous) => ({ ...previous, image: error }))
      event.target.value = ''
      return
    }
    if (localPreviewUrlRef.current) URL.revokeObjectURL(localPreviewUrlRef.current)
    const previewUrl = URL.createObjectURL(file)
    localPreviewUrlRef.current = previewUrl
    setLocalPreviewUrl(previewUrl)
    setSelectedImage(file)
    setErrors((previous) => {
      const next = { ...previous }
      delete next.image
      return next
    })
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    const validationErrors = validate(values, selectedImage, isEditing)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length) return

    setIsSaving(true)
    let didUpload = false
    try {
      let imageUrl = values.imageUrl
      let imagePublicId = values.imagePublicId
      if (selectedImage) {
        setIsUploading(true)
        const uploaded = await uploadGalleryImage(selectedImage)
        imageUrl = uploaded.url
        imagePublicId = uploaded.publicId
        didUpload = true
        setValues((previous) => ({ ...previous, imageUrl, imagePublicId }))
        setSelectedImage(null)
        setIsUploading(false)
      }

      const payload = {
        title: values.title.trim(), category: values.category, imageUrl, imagePublicId: imagePublicId || null,
        altText: values.altText.trim(), sortOrder: values.sortOrder === '' ? 0 : Number(values.sortOrder),
        isFeatured: values.isFeatured, isActive: values.isActive,
      }
      if (isEditing) await updateGalleryItem(id, payload)
      else await createGalleryItem(payload)
      navigate('/admin/gallery', {
        state: { message: isEditing ? 'Gallery image updated successfully.' : 'Gallery image added successfully.' },
      })
    } catch (err) {
      if (err.status === 401) logout()
      else if (didUpload) setFormError('The image was uploaded, but the gallery item could not be saved. Please try saving again.')
      else setFormError(err.message || 'Unable to save changes. Please try again.')
    } finally {
      setIsUploading(false)
      setIsSaving(false)
    }
  }

  const previewUrl = localPreviewUrl || values.imageUrl
  const isBusy = isSaving || isUploading

  return (
    <div>
      <div className="admin-page-header"><div><h1>{isEditing ? 'Edit Gallery Image' : 'Add Gallery Image'}</h1><p>{isEditing ? 'Update this gallery image.' : 'Add a new photo to the resort gallery.'}</p></div></div>
      {isLoading ? (
        <div className="admin-state"><div className="admin-spinner" aria-hidden="true" /><p>Loading image...</p></div>
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          {formError && <p className="admin-error-banner">{formError}</p>}
          <div className="admin-form__grid">
            <div className="admin-form__main">
              <div className="admin-field"><label htmlFor="gallery-title">Title *</label><input type="text" id="gallery-title" value={values.title} onChange={(event) => handleChange('title', event.target.value)} aria-invalid={Boolean(errors.title)} />{errors.title && <span className="admin-field__error">{errors.title}</span>}</div>
              <div className="admin-field"><label htmlFor="gallery-category">Category *</label><select id="gallery-category" value={values.category} onChange={(event) => handleChange('category', event.target.value)} aria-invalid={Boolean(errors.category)}><option value="">Select a category</option>{galleryCategoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>{errors.category && <span className="admin-field__error">{errors.category}</span>}</div>
              <div className="admin-field"><label htmlFor="gallery-alt-text">Alt Text</label><input type="text" id="gallery-alt-text" placeholder="Short description of the image for accessibility" value={values.altText} onChange={(event) => handleChange('altText', event.target.value)} /></div>
              <div className="admin-field"><label htmlFor="gallery-sort-order">Sort Order</label><input type="number" id="gallery-sort-order" value={values.sortOrder} onChange={(event) => handleChange('sortOrder', event.target.value)} aria-invalid={Boolean(errors.sortOrder)} />{errors.sortOrder && <span className="admin-field__error">{errors.sortOrder}</span>}</div>
            </div>
            <div className="admin-form__side">
              <div className="admin-field">
                <label htmlFor="gallery-image">{isEditing && values.imageUrl ? 'Current Image — Change Image' : 'Upload Image *'}</label>
                <input className="admin-file-input" type="file" id="gallery-image" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} disabled={isBusy} />
                <span className="admin-field__hint">JPG, PNG or WebP, up to 5 MB. {selectedImage ? `Selected: ${selectedImage.name}` : 'The image uploads when you save.'}</span>
                {errors.image && <span className="admin-field__error">{errors.image}</span>}
                <div className="admin-image-preview">{previewUrl ? <img src={previewUrl} alt={selectedImage ? 'Selected gallery image preview' : values.altText || values.title || 'Current gallery image'} /> : <span>Image preview will appear here</span>}</div>
                {selectedImage && <button className="admin-btn admin-btn--ghost admin-btn--sm" type="button" onClick={() => { URL.revokeObjectURL(localPreviewUrlRef.current); localPreviewUrlRef.current = ''; setLocalPreviewUrl(''); setSelectedImage(null) }} disabled={isBusy}>Remove selected image</button>}
              </div>
              <label className="admin-toggle"><input type="checkbox" checked={values.isFeatured} onChange={(event) => handleChange('isFeatured', event.target.checked)} /><span className="admin-toggle__track" aria-hidden="true" /><span className="admin-toggle__label">Featured Image</span></label>
              <label className="admin-toggle"><input type="checkbox" checked={values.isActive} onChange={(event) => handleChange('isActive', event.target.checked)} /><span className="admin-toggle__track" aria-hidden="true" /><span className="admin-toggle__label">Active (visible on website)</span></label>
            </div>
          </div>
          <div className="admin-form__actions"><button type="button" className="admin-btn admin-btn--outline" onClick={() => navigate('/admin/gallery')} disabled={isBusy}>Cancel</button><button type="submit" className="admin-btn admin-btn--primary" disabled={isBusy}>{isUploading ? 'Uploading...' : isSaving ? 'Saving...' : 'Save Image'}</button></div>
        </form>
      )}
    </div>
  )
}

export default AdminGalleryForm
