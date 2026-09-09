import { useEffect, useRef, useState } from 'react'
import { useAdminAuth } from '../../context/useAdminAuth'
import { getAdminSiteContent, updateAdminSiteContent, uploadSiteImage } from '../../services/adminApi'
import './AdminContent.css'

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const TABS = [
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'homepage', label: 'Homepage' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'dining', label: 'Dining' },
]

// Which fields belong to each tab, and how to render them. `image: true`
// marks the one field per section (About only) that gets an upload control
// instead of a plain input.
const SECTION_FIELDS = {
  about: [
    { key: 'aboutHeading', label: 'Heading', type: 'text' },
    { key: 'aboutDescription', label: 'Description', type: 'textarea' },
    { key: 'aboutImage', label: 'Main Image', type: 'image' },
  ],
  contact: [
    { key: 'contactPhoneDisplay', label: 'Phone Display', type: 'text', hint: 'Shown to visitors, e.g. +91 98765 43210' },
    { key: 'contactPhoneRaw', label: 'Phone Raw', type: 'text', hint: 'Digits only, e.g. 919876543210 — used for the Call link' },
    { key: 'contactWhatsapp', label: 'WhatsApp Number', type: 'text', hint: 'Digits only, e.g. 919876543210' },
    { key: 'contactEmail', label: 'Email', type: 'text' },
    { key: 'contactLocation', label: 'Location', type: 'text', hint: 'e.g. Koyana, Maharashtra' },
    { key: 'contactMapsUrl', label: 'Google Maps URL', type: 'text', hint: 'Share link used for "Get Directions"' },
  ],
  homepage: [
    { key: 'heroTitle', label: 'Hero Title', type: 'textarea', hint: 'Two lines are supported — put each line on its own row.' },
    { key: 'heroSubtitle', label: 'Hero Subtitle', type: 'textarea' },
    { key: 'homepageAboutHeading', label: 'About Preview Heading', type: 'text' },
    { key: 'homepageAboutText', label: 'About Preview Text', type: 'textarea' },
  ],
  experiences: [
    { key: 'experiencesHeading', label: 'Intro Heading', type: 'text' },
    { key: 'experiencesDescription', label: 'Intro Description', type: 'textarea' },
  ],
  dining: [
    { key: 'diningHeading', label: 'Intro Heading', type: 'textarea', hint: 'Two lines are supported — put each line on its own row.' },
    { key: 'diningDescription', label: 'Intro Description', type: 'textarea' },
  ],
}

function getClientImageError(file) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return 'Please upload a JPG, PNG or WebP image.'
  if (file.size > MAX_IMAGE_SIZE) return 'Image must be smaller than 5 MB.'
  return ''
}

function AdminContent() {
  const { logout } = useAdminAuth()
  const [activeTab, setActiveTab] = useState('about')
  const [values, setValues] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [localPreviewUrl, setLocalPreviewUrl] = useState('')
  const localPreviewUrlRef = useRef('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setLoadError('')
      try {
        const data = await getAdminSiteContent()
        if (!cancelled) setValues(data)
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) {
          logout()
          return
        }
        setLoadError(err.message || 'Unable to load website content. Please try again.')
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
    return () => {
      if (localPreviewUrlRef.current) URL.revokeObjectURL(localPreviewUrlRef.current)
    }
  }, [])

  useEffect(() => {
    if (!successMessage) return undefined
    const timer = setTimeout(() => setSuccessMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [successMessage])

  const handleChange = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }))
    if (saveError) setSaveError('')
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const error = getClientImageError(file)
    if (error) {
      setSaveError(error)
      event.target.value = ''
      return
    }
    if (localPreviewUrlRef.current) URL.revokeObjectURL(localPreviewUrlRef.current)
    const previewUrl = URL.createObjectURL(file)
    localPreviewUrlRef.current = previewUrl
    setLocalPreviewUrl(previewUrl)
    setSelectedImage(file)
    setSaveError('')
  }

  const handleSaveSection = async (event) => {
    event.preventDefault()
    setSaveError('')
    setIsSaving(true)
    let didUpload = false
    try {
      const fields = SECTION_FIELDS[activeTab]
      const payload = {}
      for (const field of fields) payload[field.key] = values[field.key] ?? ''

      if (activeTab === 'about' && selectedImage) {
        setIsUploading(true)
        const uploaded = await uploadSiteImage(selectedImage)
        payload.aboutImage = uploaded.url
        payload.aboutImagePublicId = uploaded.publicId
        didUpload = true
        setIsUploading(false)
      }

      const updated = await updateAdminSiteContent(payload)
      setValues((previous) => ({ ...previous, ...updated }))
      setSelectedImage(null)
      if (localPreviewUrlRef.current) {
        URL.revokeObjectURL(localPreviewUrlRef.current)
        localPreviewUrlRef.current = ''
      }
      setLocalPreviewUrl('')
      setSuccessMessage('Website content updated successfully.')
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      if (didUpload) setSaveError('The image was uploaded, but the content could not be saved. Please try saving again.')
      else setSaveError(err.message || 'Unable to save changes. Please try again.')
    } finally {
      setIsUploading(false)
      setIsSaving(false)
    }
  }

  const isBusy = isSaving || isUploading
  const activeFields = SECTION_FIELDS[activeTab]
  const aboutImagePreview = localPreviewUrl || values.aboutImage

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Website Content</h1>
          <p>Update the About, Contact, Homepage, Experiences and Dining copy shown on the website.</p>
        </div>
      </div>

      {loadError && <p className="admin-error-banner">{loadError}</p>}
      {successMessage && <p className="admin-success-banner">{successMessage}</p>}

      {isLoading ? (
        <div className="admin-state">
          <div className="admin-spinner" aria-hidden="true" />
          <p>Loading website content...</p>
        </div>
      ) : (
        <div className="admin-content-tabs">
          <div className="admin-content-tabs__nav" role="tablist" aria-label="Website content sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`admin-content-tabs__tab ${activeTab === tab.id ? 'admin-content-tabs__tab--active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.id)
                  setSaveError('')
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form className="admin-form admin-content-tabs__panel" onSubmit={handleSaveSection} noValidate>
            {saveError && <p className="admin-error-banner">{saveError}</p>}

            <div className="admin-form__main admin-content-tabs__fields">
              {activeFields.map((field) => (
                <div className="admin-field" key={field.key}>
                  <label htmlFor={`content-${field.key}`}>{field.label}</label>
                  {field.type === 'textarea' ? (
                    <textarea
                      id={`content-${field.key}`}
                      rows={field.key.includes('Description') || field.key.includes('Text') ? 4 : 3}
                      value={values[field.key] ?? ''}
                      onChange={(event) => handleChange(field.key, event.target.value)}
                    />
                  ) : field.type === 'image' ? (
                    <>
                      <input
                        className="admin-file-input"
                        type="file"
                        id={`content-${field.key}`}
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        disabled={isBusy}
                      />
                      <span className="admin-field__hint">
                        JPG, PNG or WebP, up to 5 MB.{' '}
                        {selectedImage ? `Selected: ${selectedImage.name}` : 'The image uploads when you save.'}
                      </span>
                      <div className="admin-image-preview">
                        {aboutImagePreview ? (
                          <img src={aboutImagePreview} alt="About section preview" />
                        ) : (
                          <span>Image preview will appear here</span>
                        )}
                      </div>
                      {selectedImage && (
                        <button
                          className="admin-btn admin-btn--ghost admin-btn--sm"
                          type="button"
                          onClick={() => {
                            URL.revokeObjectURL(localPreviewUrlRef.current)
                            localPreviewUrlRef.current = ''
                            setLocalPreviewUrl('')
                            setSelectedImage(null)
                          }}
                          disabled={isBusy}
                        >
                          Remove selected image
                        </button>
                      )}
                    </>
                  ) : (
                    <input
                      type="text"
                      id={`content-${field.key}`}
                      value={values[field.key] ?? ''}
                      onChange={(event) => handleChange(field.key, event.target.value)}
                    />
                  )}
                  {field.hint && <span className="admin-field__hint">{field.hint}</span>}
                </div>
              ))}
            </div>

            <div className="admin-form__actions">
              <button type="submit" className="admin-btn admin-btn--primary" disabled={isBusy}>
                {isUploading ? 'Uploading...' : isSaving ? 'Saving...' : `Save ${TABS.find((tab) => tab.id === activeTab)?.label}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default AdminContent
