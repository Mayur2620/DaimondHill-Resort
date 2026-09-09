import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/admin/AdminSidebar'
import AdminTopbar from '../components/admin/AdminTopbar'
import SEO from '../components/SEO/SEO'
import { useAdminAuth } from '../context/useAdminAuth'
import './AdminLayout.css'

function AdminLayout() {
  const { logout } = useAdminAuth()
  const navigate = useNavigate()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-layout">
      <SEO title="Diamond Hill Resort Admin" noindex />
      {/* The overlay covers the full page while open, so a nav-link click
          (which also calls onClose) is the only way to reach page content
          again — no separate route-change effect is needed to close it. */}
      <AdminSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="admin-layout__content">
        <AdminTopbar onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="admin-layout__main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
