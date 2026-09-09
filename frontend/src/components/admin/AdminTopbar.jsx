import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAdminAuth } from '../../context/useAdminAuth'
import './AdminTopbar.css'

function getPageTitle(pathname) {
  if (pathname === '/admin') return 'Dashboard'
  if (pathname === '/admin/enquiries') return 'Enquiries'
  if (/^\/admin\/enquiries\/[^/]+$/.test(pathname)) return 'Enquiry Details'
  if (pathname === '/admin/stays') return 'Stay Management'
  if (pathname === '/admin/stays/new') return 'Add Stay'
  if (/^\/admin\/stays\/[^/]+\/edit$/.test(pathname)) return 'Edit Stay'
  if (pathname === '/admin/gallery') return 'Gallery Management'
  if (pathname === '/admin/gallery/new') return 'Add Gallery Image'
  if (/^\/admin\/gallery\/[^/]+\/edit$/.test(pathname)) return 'Edit Gallery Image'
  return 'Admin'
}

function AdminTopbar({ onMenuClick }) {
  const { admin } = useAdminAuth()
  const location = useLocation()
  const title = getPageTitle(location.pathname)
  const initial = admin?.name?.trim().charAt(0).toUpperCase() || 'A'

  return (
    <header className="admin-topbar">
      <button
        type="button"
        className="admin-topbar__menu-button"
        aria-label="Open navigation menu"
        onClick={onMenuClick}
      >
        <Menu size={22} strokeWidth={1.5} />
      </button>

      <h1 className="admin-topbar__title">{title}</h1>

      <div className="admin-topbar__admin">
        <div className="admin-topbar__admin-info">
          <span className="admin-topbar__admin-name">{admin?.name}</span>
          <span className="admin-topbar__admin-role">{admin?.role}</span>
        </div>
        <span className="admin-topbar__avatar" aria-hidden="true">
          {initial}
        </span>
      </div>
    </header>
  )
}

export default AdminTopbar
