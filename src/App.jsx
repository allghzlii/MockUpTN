import { NavLink, Outlet, Link } from 'react-router-dom'
import { useAuth } from './store/AuthProvider'

export default function App() {
  const { user, logout } = useAuth()

  const publicNav = [
    { to: '/jobs', label: 'Lowongan' },
    { to: '/company', label: 'Company' },
  ]

  const linkCls = ({ isActive }) =>
    isActive ? 'underline' : 'text-gray-600 hover:text-gray-900'

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b">
        <div className="container py-3 flex items-center gap-4 justify-between">
          {/* Brand kiri: selalu ke landing */}
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="font-semibold hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
              aria-label="Kembali ke Landing"
            >
              MITRA
            </Link>

            {/* Nav tengah */}
            <nav className="flex gap-3 text-sm">
              {publicNav.map((n) => (
                <NavLink key={n.to} to={n.to} className={linkCls}>
                  {n.label}
                </NavLink>
              ))}

              {/* Tampilkan Admin hanya kalau user admin */}
              {user?.role === 'admin' && (
                <NavLink to="/admin" className={linkCls}>
                  Admin
                </NavLink>
              )}

              {/* Tampilkan Employer kalau user employer atau admin */}
              {(user?.role === 'employer' || user?.role === 'admin') && (
                <NavLink to="/employer" className={linkCls}>
                  Employer
                </NavLink>
              )}
            </nav>
          </div>

          {/* Kanan: auth controls + logo */}
          <div className="flex items-center gap-3">
            {!user ? (
              <>
                <Link to="/signin" className="text-sm underline">
                  Masuk
                </Link>
                <Link
                  to="/signup"
                  className="text-sm rounded-xl bg-blue-600 text-white px-3 py-1"
                >
                  Daftar
                </Link>
              </>
            ) : (
              <>
                <span className="text-sm text-gray-700">
                  Hi, {user.name?.split(' ')[0] || 'User'}
                </span>
                <NavLink to="/dashboard" className={linkCls}>
                  Dashboard
                </NavLink>
                <NavLink to="/account" className={linkCls}>
                  Akun
                </NavLink>
                <button
                  onClick={logout}
                  className="text-sm rounded-xl border px-3 py-1 hover:bg-gray-50"
                >
                  Logout
                </button>
              </>
            )}

            {/* Logo kanan */}
            <Link to="/" aria-label="Ke Landing">
              <img
                src="/logotn.png"
                alt="Logo Talenta Nusantara"
                className="h-12 w-auto"
              />
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-6">
        <Outlet />
      </main>
    </div>
  )
}
