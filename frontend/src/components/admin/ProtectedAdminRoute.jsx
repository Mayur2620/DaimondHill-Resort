import { Navigate, Outlet } from 'react-router-dom'
import { useAdminAuth } from '../../context/useAdminAuth'
import './ProtectedAdminRoute.css'

function ProtectedAdminRoute() {
  const { isAuthenticated, loading } = useAdminAuth()

  if (loading) {
    return (
      <div className="admin-boot">
        <div className="admin-spinner" aria-hidden="true" />
        <p>Loading admin panel…</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }

  return <Outlet />
}

export default ProtectedAdminRoute
