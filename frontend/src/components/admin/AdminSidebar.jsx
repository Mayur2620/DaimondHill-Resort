import {
  BedDouble,
  CalendarCheck,
  Compass,
  ExternalLink,
  FileText,
  Gift,
  Image,
  Inbox,
  LayoutDashboard,
  LogOut,
  UtensilsCrossed,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import './AdminSidebar.css'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck, end: false },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox, end: false },
  { to: '/admin/stays', label: 'Stay Management', icon: BedDouble, end: false },
  { to: '/admin/packages', label: 'Packages', icon: Gift, end: false },
  { to: '/admin/experiences', label: 'Experiences', icon: Compass, end: false },
  { to: '/admin/dining', label: 'Dining', icon: UtensilsCrossed, end: false },
  { to: '/admin/gallery', label: 'Gallery Management', icon: Image, end: false },
  { to: '/admin/content', label: 'Website Content', icon: FileText, end: false },
]

function AdminSidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      <button
        type="button"
        className={`admin-sidebar-overlay ${isOpen ? 'admin-sidebar-overlay--visible' : ''}`}
        onClick={onClose}
        aria-label="Close navigation menu"
        tabIndex={isOpen ? 0 : -1}
      />

      <aside className={`admin-sidebar ${isOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar__brand">
          <span className="admin-sidebar__logo-mark">DH</span>
          <div className="admin-sidebar__logo-text">
            <span className="admin-sidebar__logo-title">Diamond Hill</span>
            <span className="admin-sidebar__logo-subtitle">Admin</span>
          </div>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `admin-sidebar__link ${isActive ? 'admin-sidebar__link--active' : ''}`
              }
              onClick={onClose}
            >
              <item.icon size={18} strokeWidth={1.5} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="admin-sidebar__footer-link"
          >
            <ExternalLink size={16} strokeWidth={1.5} />
            View Website
          </a>
          <button
            type="button"
            className="admin-sidebar__footer-link admin-sidebar__logout"
            onClick={onLogout}
          >
            <LogOut size={16} strokeWidth={1.5} />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}

export default AdminSidebar
