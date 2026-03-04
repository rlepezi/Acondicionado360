import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { PublicLayout } from './components/public/PublicLayout'
import { DashboardLayout } from './components/dashboard/DashboardLayout'
import { ProtectedRoute } from './components/dashboard/ProtectedRoute'
import { HomePage } from './pages/public/HomePage'
import { ServiciosPage } from './pages/public/ServiciosPage'
import { ProductosPage } from './pages/public/ProductosPage'
import { OfertasPage } from './pages/public/OfertasPage'
import { ContactoPage } from './pages/public/ContactoPage'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { ClientesPage } from './pages/dashboard/ClientesPage'
import { ClienteDetailPage } from './pages/dashboard/ClienteDetailPage'
import { InstalacionesPage } from './pages/dashboard/InstalacionesPage'
import { ServiciosPage as ServiciosDashboardPage } from './pages/dashboard/ServiciosPage'
import { InventarioPage } from './pages/dashboard/InventarioPage'
import { WhatsAppPage } from './pages/dashboard/WhatsAppPage'
import { PricebookPage } from './pages/dashboard/PricebookPage'
import { CotizacionesPage } from './pages/dashboard/CotizacionesPage'
import { NuevaCotizacionPage } from './pages/dashboard/NuevaCotizacionPage'
import { CotizacionDetailPage } from './pages/dashboard/CotizacionDetailPage'
import { OperacionPage } from './pages/dashboard/OperacionPage'
import { ProductosDashboardPage } from './pages/dashboard/ProductosDashboardPage'
import { ProductoFormPage } from './pages/dashboard/ProductoFormPage'
import { OfertasDashboardPage } from './pages/dashboard/OfertasDashboardPage'
import { OfertaFormPage } from './pages/dashboard/OfertaFormPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="servicios" element={<ServiciosPage />} />
          <Route path="productos" element={<ProductosPage />} />
          <Route path="ofertas" element={<OfertasPage />} />
          <Route path="contacto" element={<ContactoPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="clientes" element={<ClientesPage />} />
          <Route path="clientes/:id" element={<ClienteDetailPage />} />
          <Route path="instalaciones" element={<InstalacionesPage />} />
          <Route path="servicios" element={<ServiciosDashboardPage />} />
          <Route path="pricebook" element={<PricebookPage />} />
          <Route path="cotizaciones" element={<CotizacionesPage />} />
          <Route path="cotizaciones/nueva" element={<NuevaCotizacionPage />} />
          <Route path="cotizaciones/:id" element={<CotizacionDetailPage />} />
          <Route path="operacion" element={<OperacionPage />} />
          <Route path="productos" element={<ProductosDashboardPage />} />
          <Route path="productos/nuevo" element={<ProductoFormPage />} />
          <Route path="productos/:id" element={<ProductoFormPage />} />
          <Route path="ofertas" element={<OfertasDashboardPage />} />
          <Route path="ofertas/nueva" element={<OfertaFormPage />} />
          <Route path="ofertas/:id" element={<OfertaFormPage />} />
          <Route path="inventario" element={<InventarioPage />} />
          <Route path="whatsapp" element={<WhatsAppPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
