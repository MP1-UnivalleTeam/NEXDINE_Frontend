import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
const Registro = lazy(() => import('./pages/Registro.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Menu = lazy(() => import('./pages/Menu.jsx'))
const Productos = lazy(() => import('./pages/Productos.jsx'))
const Mesas = lazy(() => import('./pages/Mesas.jsx'))
const Sucursales = lazy(() => import('./pages/Sucursales.jsx'))
const Carrito = lazy(() => import('./pages/Carrito.jsx'))
const PedidoInvitado = lazy(() => import('./pages/PedidoInvitado.jsx'))
const ResumenPedido = lazy(() => import('./pages/ResumenPedido.jsx'))
const Pedidos = lazy(() => import('./pages/Pedidos.jsx'))
const ParaLlevar = lazy(() => import('./pages/ParaLlevar.jsx'))
const Domicilios = lazy(() => import('./pages/Domicilios.jsx'))
const Favoritos = lazy(() => import('./pages/Favoritos.jsx'))
const Impuestos = lazy(() => import('./pages/Impuestos.jsx'))
const Reportes = lazy(() => import('./pages/Reportes.jsx'))
const Recordatorios = lazy(() => import('./pages/Recordatorios.jsx'))
const Reembolsos = lazy(() => import('./pages/Reembolsos.jsx'))
const MisPedidos = lazy(() => import('./pages/MisPedidos.jsx'))
const Perfil = lazy(() => import('./pages/Perfil.jsx'))
const Inicio = lazy(() => import('./pages/Inicio.jsx'))
const Cocina = lazy(() => import('./pages/Cocina.jsx'))
import RutaProtegida, { RedireccionInicio } from './components/RutaProtegida.jsx'
import { MODULOS } from './config/navegacion.js'
import { CarritoProvider } from './context/CarritoContext.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import DialogoGlobal from './components/DialogoGlobal.jsx'

function App() {
  return (
    <BrowserRouter>
      <CarritoProvider>
        <ErrorBoundary>
          <Suspense fallback={<div role="status" aria-label="Cargando" style={{ minHeight: '100vh' }} />}>
          <Routes>
            {/* Públicas: inicio de sesión, registro y flujo de pedido del cliente */}
            <Route path="/" element={<RedireccionInicio />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/menu/:slug" element={<Menu />} />
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/pedido" element={<PedidoInvitado />} />
            <Route path="/resumen/:pedidoId" element={<ResumenPedido />} />

            {/* Con sesión: cada módulo solo para los roles definidos en config/navegacion.js */}
            {[
              ['inicio', <Inicio />],
              ['pedidos', <Pedidos />],
              ['mesas', <Mesas />],
              ['paraLlevar', <ParaLlevar />],
              ['domicilios', <Domicilios />],
              ['cocina', <Cocina />],
              ['reportes', <Reportes />],
              ['reembolsos', <Reembolsos />],
              ['productos', <Productos />],
              ['usuarios', <Dashboard />],
              ['sucursales', <Sucursales />],
              ['impuestos', <Impuestos />],
              ['recordatorios', <Recordatorios />],
              ['misPedidos', <MisPedidos />],
              ['favoritos', <Favoritos />],
              ['perfil', <Perfil />]
            ].map(([clave, pagina]) => (
              <Route
                key={clave}
                path={MODULOS[clave].ruta}
                element={<RutaProtegida roles={MODULOS[clave].roles}>{pagina}</RutaProtegida>}
              />
            ))}

            {/* Los horarios ahora se configuran en cada tarjeta de sucursal. */}
            <Route path="/horarios" element={<Navigate to="/sucursales" replace />} />
            <Route path="*" element={<RedireccionInicio />} />
          </Routes>
          </Suspense>
        </ErrorBoundary>
        <DialogoGlobal />
      </CarritoProvider>
    </BrowserRouter>
  )
}

export default App
