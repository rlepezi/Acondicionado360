import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Wrench,
  ClipboardList,
  Package,
  MessageCircle,
  LogOut,
  Thermometer,
  BookOpen,
  FileText,
  BarChart3,
  ChevronDown,
  User,
  ShoppingBag,
  Tag,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { signOut } from '../../services/auth'
import './DashboardLayout.css'

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/dashboard/clientes', icon: Users, label: 'Clientes' },
  { to: '/dashboard/instalaciones', icon: Thermometer, label: 'Instalaciones' },
  { to: '/dashboard/servicios', icon: Wrench, label: 'Servicios' },
  { to: '/dashboard/pricebook', icon: BookOpen, label: 'Base de precios' },
  { to: '/dashboard/cotizaciones', icon: FileText, label: 'Cotizaciones' },
  { to: '/dashboard/operacion', icon: BarChart3, label: 'Operación del mes' },
  { to: '/dashboard/productos', icon: ShoppingBag, label: 'Productos' },
  { to: '/dashboard/ofertas', icon: Tag, label: 'Ofertas' },
  { to: '/dashboard/inventario', icon: Package, label: 'Inventario' },
  { to: '/dashboard/whatsapp', icon: MessageCircle, label: 'WhatsApp' },
]

export function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const handleSignOut = async () => {
    setUserMenuOpen(false)
    await signOut()
    navigate('/login')
  }

  const isActive = (to: string) =>
    location.pathname === to ||
    (to === '/dashboard/cotizaciones' && location.pathname.startsWith('/dashboard/cotizaciones')) ||
    (to === '/dashboard/productos' && location.pathname.startsWith('/dashboard/productos')) ||
    (to === '/dashboard/ofertas' && location.pathname.startsWith('/dashboard/ofertas'))

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/dashboard" className="sidebar-brand">
          {profile?.logoUrl ? (
            <img src={profile.logoUrl} alt="" className="sidebar-brand-logo" />
          ) : (
            <span className="sidebar-brand-icon">
              <Thermometer size={26} strokeWidth={2} />
            </span>
          )}
          <span className="sidebar-brand-name">{profile?.nombreComercial || 'ClimaPro'}</span>
        </Link>
        <nav className="sidebar-nav">
          {nav.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`sidebar-link ${isActive(to) ? 'active' : ''}`}
            >
              <Icon size={20} strokeWidth={1.75} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <Link to="/" className="sidebar-link sidebar-link-footer">
            <ClipboardList size={20} />
            <span>Ver sitio público</span>
          </Link>
        </div>
      </aside>

      <div className="dashboard-right">
        <header className="dashboard-topbar">
          <div className="topbar-spacer" />
          <div className="topbar-user-wrap">
            <button
              type="button"
              onClick={() => setUserMenuOpen((o) => !o)}
              className="topbar-user-btn"
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
            >
              <span className="topbar-user-avatar">
                <User size={18} />
              </span>
              <span className="topbar-user-name">
                {profile?.nombreComercial || user?.email || 'Usuario'}
              </span>
              <ChevronDown size={16} className="topbar-user-chevron" />
            </button>
            {userMenuOpen && (
              <>
                <div
                  className="topbar-backdrop"
                  aria-hidden="true"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="topbar-dropdown">
                  <div className="topbar-dropdown-email">{user?.email}</div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="topbar-dropdown-item topbar-dropdown-logout"
                  >
                    <LogOut size={16} />
                    Cerrar sesión
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
