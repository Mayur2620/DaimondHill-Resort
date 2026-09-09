import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAdminAuth } from '../../context/useAdminAuth'
import {
  createExperience,
  getAdminExperience,
  updateExperience,
  uploadExperienceImage,
} from '../../services/adminApi'
import './AdminExperienceForm.css'

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const initialFormState = {
  title: '', slug: '', shortDescription: '', description: '',
  imageUrl: '', imagePublicId: '', isFeatured: false, isActive: true, sortOrder: '0',
}

function validate(values) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Experience title is required.'
  if (values.slug.trim() && !SLUG_PATTERN.test(values.slug.trim())) {
    errors.slug = 'Use lowercase letters, numbers and hyphens only (e.g. jungle-safari).'
  }
  if (values.sortOrder !== '' && !Number.isInteger(Number(values.sortOrder))) {
    errors.sortOrder = 'Sort order must be a whole number.'
  }
  return errors
}

function getClientImageError(file) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return 'Please upload a JPG, PNG or WebP image.'
  if (file.size > MAX_IMAGE_SIZE) return 'Image must be smaller than 5 MB.'
  return ''
}

function AdminExperienceForm() {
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
        const experience = await getAdminExperience(id)
        if (cancelled) return
        setValues({
          title: experience.title || '',
          slug: experience.slug || '',
          shortDescription: experience.shortDescription || '',
          description: experience.description || '',
          imageUrl: experience.imageUrl || '',
          imagePublicId: experience.imagePublicId || '',
          isFeatured: Boolean(experience.isFeatured),
          isActive: Boolean(experience.isActive),
          sortOrder: String(experience.sortOrder ?? 0),
        })
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) logout()
        else setFormError(err.status === 404 ? 'This experience could not be found.' : 'Unable to load this experience. Please try again.')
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
      setErrors((previous) => ({ ...previous, imageUrl: error }))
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
      delete next.imageUrl
      return next
    })
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    const validationErrors = validate(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length) return

    setIsSaving(true)
    let didUpload = false
    try {
      let imageUrl = values.imageUrl
      let imagePublicId = values.imagePublicId
      if (selectedImage) {
        setIsUploading(true)
        const uploaded = await uploadExperienceImage(selectedImage)
        imageUrl = uploaded.url
        imagePublicId = uploaded.publicId
        didUpload = true
        setValues((previous) => ({ ...previous, imageUrl, imagePublicId }))
        setSelectedImage(null)
        setIsUploading(false)
      }

      const payload = {
        title: values.title.trim(),
        shortDescription: values.shortDescription.trim(),
        description: values.description.trim(),
        imageUrl,
        imagePublicId: imagePublicId || null,
        isFeatured: values.isFeatured,
        isActive: values.isActive,
        sortOrder: values.sortOrder === '' ? 0 : Number(values.sortOrder),
      }
      if (values.slug.trim()) payload.slug = values.slug.trim()

      if (isEditing) await updateExperience(id, payload)
      else await createExperience(payload)
      navigate('/admin/experiences', {
        state: { message: isEditing ? 'Experience updated successfully.' : 'Experience created successfully.' },
      })
    } catch (err) {
      if (err.status === 401) logout()
      else if (didUpload) setFormError('The image was uploaded, but the experience could not be saved. Please try saving again.')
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
      <div className="admin-page-header">
        <div>
          <h1>{isEditing ? 'Edit Experience' : 'Add Experience'}</h1>
          <p>{isEditing ? 'Update the details for this experience.' : 'Add a new resort experience or activity.'}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="admin-state"><div className="admin-spinner" aria-hidden="true" /><p>Loading experience...</p></div>
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          {formError && <p className="admin-error-banner">{formError}</p>}
          <div className="admin-form__grid">
            <div className="admin-form__main">
              <div className="admin-field"><label htmlFor="experience-title">Title *</label><input type="text" id="experience-title" value={values.title} onChange={(event) => handleChange('title', event.target.value)} aria-invalid={Boolean(errors.title)} />{errors.title && <span className="admin-field__error">{errors.title}</span>}</div>
              <div className="admin-field"><label htmlFor="experience-slug">Slug</label><input type="text" id="experience-slug" placeholder="Auto-generated from title if left blank" value={values.slug} onChange={(event) => handleChange('slug', event.target.value)} aria-invalid={Boolean(errors.slug)} />{errors.slug && <span className="admin-field__error">{errors.slug}</span>}</div>
              <div className="admin-field"><label htmlFor="experience-short-description">Short Description</label><textarea id="experience-short-description" rows={2} value={values.shortDescription} onChange={(event) => handleChange('shortDescription', event.target.value)} /></div>
              <div className="admin-field"><label htmlFor="experience-description">Full Description</label><textarea id="experience-description" rows={5} value={values.description} onChange={(event) => handleChange('description', event.target.value)} /></div>
            </div>
            <div className="admin-form__side">
              <div className="admin-field">
                <label htmlFor="experience-image">{isEditing && values.imageUrl ? 'Current Image — Change Image' : 'Image'}</label>
                <input className="admin-file-input" type="file" id="experience-image" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} disabled={isBusy} />
                <span className="admin-field__hint">JPG, PNG or WebP, up to 5 MB. {selectedImage ? `Selected: ${selectedImage.name}` : 'The image uploads when you save.'}</span>
                {errors.imageUrl && <span className="admin-field__error">{errors.imageUrl}</span>}
                <div className="admin-image-preview">{previewUrl ? <img src={previewUrl} alt={selectedImage ? 'Selected image preview' : 'Current image'} /> : <span>Image preview will appear here</span>}</div>
                {selectedImage && <button className="admin-btn admin-btn--ghost admin-btn--sm" type="button" onClick={() => { URL.revokeObjectURL(localPreviewUrlRef.current); localPreviewUrlRef.current = ''; setLocalPreviewUrl(''); setSelectedImage(null) }} disabled={isBusy}>Remove selected image</button>}
              </div>
              <label className="admin-toggle"><input type="checkbox" checked={values.isFeatured} onChange={(event) => handleChange('isFeatured', event.target.checked)} /><span className="admin-toggle__track" aria-hidden="true" /><span className="admin-toggle__label">Featured Experience</span></label>
              <label className="admin-toggle"><input type="checkbox" checked={values.isActive} onChange={(event) => handleChange('isActive', event.target.checked)} /><span className="admin-toggle__track" aria-hidden="true" /><span className="admin-toggle__label">Active (visible on website)</span></label>
              <div className="admin-field"><label htmlFor="experience-sort-order">Sort Order</label><input type="number" id="experience-sort-order" value={values.sortOrder} onChange={(event) => handleChange('sortOrder', event.target.value)} aria-invalid={Boolean(errors.sortOrder)} />{errors.sortOrder && <span className="admin-field__error">{errors.sortOrder}</span>}</div>
            </div>
          </div>
          <div className="admin-form__actions"><button type="button" className="admin-btn admin-btn--outline" onClick={() => navigate('/admin/experiences')} disabled={isBusy}>Cancel</button><button type="submit" className="admin-btn admin-btn--primary" disabled={isBusy}>{isUploading ? 'Uploading...' : isSaving ? 'Saving...' : 'Save Experience'}</button></div>
        </form>
      )}
    </div>
  )
}

export default AdminExperienceForm
