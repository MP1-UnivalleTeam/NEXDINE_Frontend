import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import api, { usuarioEnCache } from '../services/api.js'
import { rutaInicio, ubicarRuta } from '../config/navegacion.js'
import { colores } from '../styles/tokens.js'
import { PantallaCarga } from './Esqueletos.jsx'
import { MenuLateral, MenuEnLayout } from './Sidebar.jsx'

export const CLAVE_AVISO = 'nexdine.aviso'

/**
 * Protege una ruta: sin sesión lleva al inicio de sesión y, si el rol no
 * tiene acceso, lleva a la pantalla de inicio de ese rol y explica por qué
 * (en vez de mostrar una página en blanco o un error del servidor).
 */
function RutaProtegida({ roles, children }) {
  const ubicacion = useLocation()
  const navigate = useNavigate()
  // Con sesión ya conocida se muestra la pantalla al instante y se revalida en silencio.
  const [estado, setEstado] = useState(() => {
    const usuario = usuarioEnCache()
    return { cargando: !usuario, usuario }
  })

  useEffect(() => {
    let activo = true
    const cargar = () => api.get('/api/auth/me')
      .then(({ data }) => { if (activo) setEstado({ cargando: false, usuario: data }) })
      .catch(() => { if (activo) setEstado({ cargando: false, usuario: null }) })
    cargar()
    // Cambios de perfil (foto, tema, nombre) refrescan el menú sin recargar.
    window.addEventListener('nexdine:cambio', cargar)
    return () => { activo = false; window.removeEventListener('nexdine:cambio', cargar) }
  }, [ubicacion.pathname])

  const cerrarSesion = async () => {
    try { await api.get('/logout') } catch { /* sesión ya cerrada */ }
    navigate('/login')
  }

  if (estado.cargando) {
    return (
      <PantallaCarga />
    )
  }

  if (!estado.usuario) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  }

  if (roles && !roles.includes(estado.usuario.rol)) {
    const destino = rutaInicio(estado.usuario.rol)
    const modulo = ubicarRuta(ubicacion.pathname)?.modulo?.etiqueta
    try {
      sessionStorage.setItem(CLAVE_AVISO, modulo
        ? `Tu rol no tiene acceso a "${modulo}". Te llevamos a tu pantalla de inicio.`
        : 'Esa página no está disponible para tu rol.')
    } catch {
      // Sin almacenamiento: se redirige sin aviso.
    }
    return <Navigate to={destino} replace />
  }

  return (
    <MenuEnLayout.Provider value>
      <MenuLateral currentUser={estado.usuario} onLogout={cerrarSesion} />
      {children}
    </MenuEnLayout.Provider>
  )
}

/** Ruta desconocida o raíz: lleva al inicio del rol si hay sesión, si no al login. */
export function RedireccionInicio() {
  const [destino, setDestino] = useState(null)
  useEffect(() => {
    api.get('/api/auth/me')
      .then(({ data }) => setDestino(rutaInicio(data?.rol)))
      .catch(() => setDestino('/login'))
  }, [])
  if (!destino) {
    return <div role="status" aria-label="Cargando" style={{ minHeight: '100vh', backgroundColor: colores.fondo }} />
  }
  return <Navigate to={destino} replace />
}

export default RutaProtegida
