import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAdminAuth } from '../../context/useAdminAuth'
import { createStay, getAdminStay, updateStay, uploadStayImage } from '../../services/adminApi'
import './AdminStayForm.css'

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const initialFormState = {
  name: '', slug: '', shortDescription: '', description: '', guestCapacity: '', stayType: '',
  featuredImage: '', featuredImagePublicId: '', isFeatured: false, isActive: true, sortOrder: '0',
  inventoryEnabled: false, totalUnits: '',
  pricingEnabled: false, basePrice: '', weekendPrice: '', taxPercentage: '',
}

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Stay name is required.'
  if (values.slug.trim() && !SLUG_PATTERN.test(values.slug.trim())) {
    errors.slug = 'Use lowercase letters, numbers and hyphens only (e.g. valley-view-room).'
  }
  if (values.guestCapacity !== '') {
    const guestCapacity = Number(values.guestCapacity)
    if (!Number.isInteger(guestCapacity) || guestCapacity < 1) {
      errors.guestCapacity = 'Guest capacity must be a positive whole number.'
    }
  }
  if (values.sortOrder !== '' && !Number.isInteger(Number(values.sortOrder))) {
    errors.sortOrder = 'Sort order must be a whole number.'
  }
  if (values.inventoryEnabled) {
    const totalUnits = Number(values.totalUnits)
    if (values.totalUnits === '' || !Number.isInteger(totalUnits) || totalUnits < 1) {
      errors.totalUnits = 'Enter how many units exist for this stay (at least 1).'
    }
  }
  if (values.pricingEnabled) {
    const basePrice = Number(values.basePrice)
    if (values.basePrice === '' || !Number.isFinite(basePrice) || basePrice <= 0) {
      errors.basePrice = 'Enter a base price per night (a positive amount).'
    }
  }
  if (values.weekendPrice !== '') {
    const weekendPrice = Number(values.weekendPrice)
    if (!Number.isFinite(weekendPrice) || weekendPrice <= 0) {
      errors.weekendPrice = 'Weekend price must be a positive amount.'
    }
  }
  if (values.taxPercentage !== '') {
    const taxPercentage = Number(values.taxPercentage)
    if (!Number.isFinite(taxPercentage) || taxPercentage < 0 || taxPercentage > 100) {
      errors.taxPercentage = 'Tax percentage must be between 0 and 100.'
    }
  }
  return errors
}

function getClientImageError(file) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return 'Please upload a JPG, PNG or WebP image.'
  if (file.size > MAX_IMAGE_SIZE) return 'Image must be smaller than 5 MB.'
  return ''
}

function AdminStayForm() {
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
        const stay = await getAdminStay(id)
        if (cancelled) return
        setValues({
          name: stay.name || '',
          slug: stay.slug || '',
          shortDescription: stay.shortDescription || '',
          description: stay.description || '',
          guestCapacity:
            stay.guestCapacity === null || stay.guestCapacity === undefined
              ? ''
              : String(stay.guestCapacity),
          stayType: stay.stayType || '',
          featuredImage: stay.featuredImage || '',
          featuredImagePublicId: stay.featuredImagePublicId || '',
          isFeatured: Boolean(stay.isFeatured),
          isActive: Boolean(stay.isActive),
          sortOrder: String(stay.sortOrder ?? 0),
          inventoryEnabled: Boolean(stay.inventoryEnabled),
          totalUnits: stay.totalUnits === null || stay.totalUnits === undefined ? '' : String(stay.totalUnits),
          pricingEnabled: Boolean(stay.pricingEnabled),
          basePrice: stay.basePrice === null || stay.basePrice === undefined ? '' : String(stay.basePrice),
          weekendPrice: stay.weekendPrice === null || stay.weekendPrice === undefined ? '' : String(stay.weekendPrice),
          taxPercentage: stay.taxPercentage === null || stay.taxPercentage === undefined ? '' : String(stay.taxPercentage),
        })
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) logout()
        else setFormError(err.status === 404 ? 'This stay could not be found.' : 'Unable to load this stay. Please try again.')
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
      setErrors((previous) => ({ ...previous, featuredImage: error }))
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
      delete next.featuredImage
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
      let imageUrl = values.featuredImage
      let imagePublicId = values.featuredImagePublicId
      if (selectedImage) {
        setIsUploading(true)
        const uploaded = await uploadStayImage(selectedImage)
        imageUrl = uploaded.url
        imagePublicId = uploaded.publicId
        didUpload = true
        setValues((previous) => ({
          ...previous,
          featuredImage: imageUrl,
          featuredImagePublicId: imagePublicId,
        }))
        setSelectedImage(null)
        setIsUploading(false)
      }

      const payload = {
        name: values.name.trim(),
        shortDescription: values.shortDescription.trim(),
        description: values.description.trim(),
        guestCapacity: values.guestCapacity === '' ? null : Number(values.guestCapacity),
        stayType: values.stayType.trim(),
        featuredImage: imageUrl,
        featuredImagePublicId: imagePublicId || null,
        isFeatured: values.isFeatured,
        isActive: values.isActive,
        sortOrder: values.sortOrder === '' ? 0 : Number(values.sortOrder),
        inventoryEnabled: values.inventoryEnabled,
        totalUnits: values.inventoryEnabled && values.totalUnits !== '' ? Number(values.totalUnits) : null,
        pricingEnabled: values.pricingEnabled,
        basePrice: values.pricingEnabled && values.basePrice !== '' ? Number(values.basePrice) : null,
        weekendPrice: values.weekendPrice !== '' ? Number(values.weekendPrice) : null,
        taxPercentage: values.taxPercentage !== '' ? Number(values.taxPercentage) : null,
      }
      if (values.slug.trim()) payload.slug = values.slug.trim()

      if (isEditing) await updateStay(id, payload)
      else await createStay(payload)
      navigate('/admin/stays', {
        state: { message: isEditing ? 'Stay updated successfully.' : 'Stay created successfully.' },
      })
    } catch (err) {
      if (err.status === 401) logout()
      else if (didUpload) setFormError('The image was uploaded, but the stay could not be saved. Please try saving again.')
      else setFormError(err.message || 'Unable to save changes. Please try again.')
    } finally {
      setIsUploading(false)
      setIsSaving(false)
    }
  }

  const previewUrl = localPreviewUrl || values.featuredImage
  const isBusy = isSaving || isUploading

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>{isEditing ? 'Edit Stay' : 'Add Stay'}</h1>
          <p>{isEditing ? 'Update the details for this stay.' : 'Add a new room or stay type.'}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="admin-state"><div className="admin-spinner" aria-hidden="true" /><p>Loading stay...</p></div>
      ) : (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          {formError && <p className="admin-error-banner">{formError}</p>}
          <div className="admin-form__grid">
            <div className="admin-form__main">
              <div className="admin-field"><label htmlFor="stay-name">Stay Name *</label><input type="text" id="stay-name" value={values.name} onChange={(event) => handleChange('name', event.target.value)} aria-invalid={Boolean(errors.name)} />{errors.name && <span className="admin-field__error">{errors.name}</span>}</div>
              <div className="admin-field"><label htmlFor="stay-slug">Slug</label><input type="text" id="stay-slug" placeholder="Auto-generated from name if left blank" value={values.slug} onChange={(event) => handleChange('slug', event.target.value)} aria-invalid={Boolean(errors.slug)} />{errors.slug && <span className="admin-field__error">{errors.slug}</span>}</div>
              <div className="admin-field"><label htmlFor="stay-short-description">Short Description</label><textarea id="stay-short-description" rows={2} value={values.shortDescription} onChange={(event) => handleChange('shortDescription', event.target.value)} /></div>
              <div className="admin-field"><label htmlFor="stay-description">Full Description</label><textarea id="stay-description" rows={5} value={values.description} onChange={(event) => handleChange('description', event.target.value)} /></div>
              <div className="admin-field-row">
                <div className="admin-field"><label htmlFor="stay-guest-capacity">Guest Capacity</label><input type="number" id="stay-guest-capacity" min="1" value={values.guestCapacity} onChange={(event) => handleChange('guestCapacity', event.target.value)} aria-invalid={Boolean(errors.guestCapacity)} />{errors.guestCapacity && <span className="admin-field__error">{errors.guestCapacity}</span>}</div>
                <div className="admin-field"><label htmlFor="stay-type">Stay Type</label><input type="text" id="stay-type" placeholder="e.g. Room, Cottage, Suite" value={values.stayType} onChange={(event) => handleChange('stayType', event.target.value)} /></div>
              </div>
            </div>
            <div className="admin-form__side">
              <div className="admin-field">
                <label htmlFor="stay-image">{isEditing && values.featuredImage ? 'Current Image — Change Image' : 'Featured Image'}</label>
                <input className="admin-file-input" type="file" id="stay-image" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} disabled={isBusy} />
                <span className="admin-field__hint">JPG, PNG or WebP, up to 5 MB. {selectedImage ? `Selected: ${selectedImage.name}` : 'The image uploads when you save.'}</span>
                {errors.featuredImage && <span className="admin-field__error">{errors.featuredImage}</span>}
                <div className="admin-image-preview">{previewUrl ? <img src={previewUrl} alt={selectedImage ? 'Selected featured image preview' : 'Current featured image'} /> : <span>Image preview will appear here</span>}</div>
                {selectedImage && <button className="admin-btn admin-btn--ghost admin-btn--sm" type="button" onClick={() => { URL.revokeObjectURL(localPreviewUrlRef.current); localPreviewUrlRef.current = ''; setLocalPreviewUrl(''); setSelectedImage(null) }} disabled={isBusy}>Remove selected image</button>}
              </div>
              <label className="admin-toggle"><input type="checkbox" checked={values.isFeatured} onChange={(event) => handleChange('isFeatured', event.target.checked)} /><span className="admin-toggle__track" aria-hidden="true" /><span className="admin-toggle__label">Featured Stay</span></label>
              <label className="admin-toggle"><input type="checkbox" checked={values.isActive} onChange={(event) => handleChange('isActive', event.target.checked)} /><span className="admin-toggle__track" aria-hidden="true" /><span className="admin-toggle__label">Active (visible on website)</span></label>
              <div className="admin-field"><label htmlFor="stay-sort-order">Sort Order</label><input type="number" id="stay-sort-order" value={values.sortOrder} onChange={(event) => handleChange('sortOrder', event.target.value)} aria-invalid={Boolean(errors.sortOrder)} />{errors.sortOrder && <span className="admin-field__error">{errors.sortOrder}</span>}</div>
            </div>
          </div>

          <div className="admin-form__section">
            <h2 className="admin-form__section-title">Availability Management</h2>
            <label className="admin-toggle">
              <input
                type="checkbox"
                checked={values.inventoryEnabled}
                onChange={(event) => handleChange('inventoryEnabled', event.target.checked)}
              />
              <span className="admin-toggle__track" aria-hidden="true" />
              <span className="admin-toggle__label">Manage Inventory</span>
            </label>

            {values.inventoryEnabled && (
              <div className="admin-field admin-form__section-field">
                <label htmlFor="stay-total-units">Total Units / Rooms *</label>
                <input
                  type="number"
                  id="stay-total-units"
                  min="1"
                  placeholder="e.g. 5"
                  value={values.totalUnits}
                  onChange={(event) => handleChange('totalUnits', event.target.value)}
                  aria-invalid={Boolean(errors.totalUnits)}
                />
                <span className="admin-field__hint">
                  Enter how many units of this stay type can be booked for the same night.
                </span>
                {errors.totalUnits && <span className="admin-field__error">{errors.totalUnits}</span>}
              </div>
            )}

            {!values.inventoryEnabled && (
              <p className="admin-field__hint admin-form__section-field">
                Inventory is off — the site will show &ldquo;Contact for availability&rdquo; for this stay
                instead of a live available/not-available check.
              </p>
            )}

            {isEditing && (
              <Link to={`/admin/stays/${id}/availability`} className="admin-btn admin-btn--outline admin-form__section-field">
                Manage Availability Calendar
              </Link>
            )}
          </div>

          <div className="admin-form__section">
            <h2 className="admin-form__section-title">Pricing</h2>
            <label className="admin-toggle">
              <input
                type="checkbox"
                checked={values.pricingEnabled}
                onChange={(event) => handleChange('pricingEnabled', event.target.checked)}
              />
              <span className="admin-toggle__track" aria-hidden="true" />
              <span className="admin-toggle__label">Enable Pricing</span>
            </label>

            {values.pricingEnabled ? (
              <div className="admin-pricing-fields">
                <div className="admin-field">
                  <label htmlFor="stay-base-price">Base Price / Night (₹) *</label>
                  <input
                    type="number"
                    id="stay-base-price"
                    min="0.01"
                    step="0.01"
                    placeholder="e.g. 4500"
                    value={values.basePrice}
                    onChange={(event) => handleChange('basePrice', event.target.value)}
                    aria-invalid={Boolean(errors.basePrice)}
                  />
                  {errors.basePrice && <span className="admin-field__error">{errors.basePrice}</span>}
                </div>
                <div className="admin-field">
                  <label htmlFor="stay-weekend-price">Weekend Price / Night (₹)</label>
                  <input
                    type="number"
                    id="stay-weekend-price"
                    min="0.01"
                    step="0.01"
                    placeholder="Optional — defaults to base price"
                    value={values.weekendPrice}
                    onChange={(event) => handleChange('weekendPrice', event.target.value)}
                    aria-invalid={Boolean(errors.weekendPrice)}
                  />
                  <span className="admin-field__hint">Applies Saturday and Sunday nights only.</span>
                  {errors.weekendPrice && <span className="admin-field__error">{errors.weekendPrice}</span>}
                </div>
                <div className="admin-field">
                  <label htmlFor="stay-tax-percentage">Tax Percentage (%)</label>
                  <input
                    type="number"
                    id="stay-tax-percentage"
                    min="0"
                    max="100"
                    step="0.01"
                    placeholder="Optional — leave blank if no tax"
                    value={values.taxPercentage}
                    onChange={(event) => handleChange('taxPercentage', event.target.value)}
                    aria-invalid={Boolean(errors.taxPercentage)}
                  />
                  {errors.taxPercentage && <span className="admin-field__error">{errors.taxPercentage}</span>}
                </div>
                <div className="admin-field">
                  <label htmlFor="stay-price-unit">Price Unit</label>
                  <input type="text" id="stay-price-unit" value="Per Night" disabled />
                </div>
              </div>
            ) : (
              <p className="admin-field__hint admin-form__section-field">
                Pricing is off — the site will show &ldquo;Contact for Price&rdquo; for this stay.
              </p>
            )}

            {isEditing && (
              <Link to={`/admin/stays/${id}/rates`} className="admin-btn admin-btn--outline admin-form__section-field">
                Manage Rates &amp; Seasonal Pricing
              </Link>
            )}
          </div>

          <div className="admin-form__actions"><button type="button" className="admin-btn admin-btn--outline" onClick={() => navigate('/admin/stays')} disabled={isBusy}>Cancel</button><button type="submit" className="admin-btn admin-btn--primary" disabled={isBusy}>{isUploading ? 'Uploading...' : isSaving ? 'Saving...' : 'Save Stay'}</button></div>
        </form>
      )}
    </div>
  )
}

export default AdminStayForm
