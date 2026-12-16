import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api.js'
import { obtenerMensajeError } from '../services/mensajes.js'
import { rutaInicio } from '../config/navegacion.js'
import { colores, sombras, radios, btnPrimario } from '../styles/tokens.js'

function Login() {
  const [nombre, setNombre] = useState('')
  const [contraseña, setContraseña] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [suspendido, setSuspendido] = useState(false)
  const [verContrasena, setVerContrasena] = useState(false)
  // El formulario se muestra de inmediato: la comprobación de sesión corre en segundo plano.
  const [arranqueLento, setArranqueLento] = useState(false)
  const navigate = useNavigate()


  useEffect(() => {
    let cancelado = false
    api.get('/api/auth/check', { timeout: 70000 })
      .then((response) => {
        if (!cancelado) navigate(rutaInicio(response.data?.rol), { replace: true })
      })
      .catch(() => {})
    return () => { cancelado = true }
  }, [navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (cargando) return

    setError('')
    setSuspendido(false)
    if (!nombre.trim() || !contraseña) {
      setError('Ingresa tu usuario y contraseña.')
      return
    }

    const params = new URLSearchParams()
    params.append('nombre', nombre.trim())
    params.append('contraseña', contraseña)

    setCargando(true)
    // Servidor dormido (planes gratuitos): tras unos segundos se explica la espera.
    const aviso = setTimeout(() => setArranqueLento(true), 4000)
    try {
      const response = await api.post('/login', params, { timeout: 70000 })
      navigate(rutaInicio(response.data?.rol), { replace: true })
    } catch (err) {
      const estado = err.response?.status
      if (estado === 401) {
        setError('Usuario o contraseña incorrectos.')
      } else if (estado === 403) {
        setSuspendido(true)
      } else {
        setError(obtenerMensajeError(err, 'No fue posible iniciar sesión. Intenta nuevamente.'))
      }
    } finally {
      clearTimeout(aviso)
      setArranqueLento(false)
      setCargando(false)
    }
  }

  return (
    <div style={{
      backgroundColor: colores.fondo,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '24px 16px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
        padding: '2rem',
        borderRadius: `${radios.xl}px`,
        boxShadow: sombras.nivel3,
        background: colores.tarjeta
      }}>
        <div className="text-center mb-4">
          <i className="fa-solid fa-utensils fa-2x" aria-hidden="true" style={{ color: colores.primarioTexto }}></i>
          <h3 className="mt-2" style={{
            color: colores.primarioTexto,
            fontWeight: 'bold',
            letterSpacing: '2px'
          }}>NEXDINE</h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold" htmlFor="login-usuario">Usuario</label>
            <input
              id="login-usuario"
              type="text"
              name="nombre"
              className="form-control"
              placeholder="Tu usuario"
              autoComplete="username"
              required
              value={nombre}
              onChange={(event) => { setNombre(event.target.value); setError(''); setSuspendido(false) }}
              disabled={cargando}
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold" htmlFor="login-contrasena">Contraseña</label>
            <div className="position-relative">
            <input
              id="login-contrasena"
              type={verContrasena ? 'text' : 'password'}
              name="contraseña"
              className="form-control"
              placeholder="Contraseña"
              autoComplete="current-password"
              required
              value={contraseña}
              onChange={(event) => { setContraseña(event.target.value); setError('') }}
              disabled={cargando}
              style={{ paddingRight: '48px' }}
            />
            <button type="button" onClick={() => setVerContrasena(v => !v)} aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={verContrasena}
              style={{ position: 'absolute', top: 0, right: 0, height: '100%', width: '44px', border: 'none', background: 'transparent', color: colores.textoSuave, cursor: 'pointer' }}>
              <i className={`fa-solid ${verContrasena ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
            </button>
            </div>
          </div>

          {error && (
            <div role="alert" className="alert alert-danger small mb-3">
              <i className="fa-solid fa-circle-exclamation me-1"></i>
              <span>{error}</span>
            </div>
          )}

          {suspendido && (
            <div role="alert" className="alert small mb-3 d-flex align-items-center gap-2" style={{
              backgroundColor: colores.advertenciaFondo,
              border: `1px solid ${colores.advertencia}`,
              color: colores.advertenciaTexto,
              borderRadius: `${radios.sm}px`
            }}>
              <i className="fa-solid fa-ban fa-lg text-warning"></i>
              <div>
                <strong>Cuenta suspendida</strong><br />
                Tu cuenta ha sido desactivada. Contacta al administrador.
              </div>
            </div>
          )}

          {arranqueLento && (
            <div role="status" className="small mb-3" style={{ color: colores.textoSuave }}>
              <i className="fa-solid fa-circle-notch fa-spin me-1" aria-hidden="true"></i>
              El servidor estaba en reposo y está arrancando. Puede tardar hasta un minuto; no cierres esta ventana.
            </div>
          )}

          <button
            type="submit"
            className="btn w-100 d-flex align-items-center justify-content-center gap-2"
            style={{ ...btnPrimario, border: 'none' }}
            disabled={cargando}
          >
            {cargando ? (
              <>
                <span className="spinner-border spinner-border-sm"></span>
                Ingresando...
              </>
            ) : (
              <>
                <i className="fa-solid fa-right-to-bracket"></i> Iniciar sesión
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-3">
          <small style={{ color: colores.textoSuave }}>
            ¿Eres cliente y no tienes cuenta?{' '}
            <Link to="/registro" style={{ color: colores.secundario, fontWeight: 600 }}>
              Regístrate
            </Link>
          </small>
        </div>

        <small style={{ display: 'block', color: colores.textoSuave, fontSize: '12px', marginTop: '10px', textAlign: 'center' }}>
          El acceso usa el nombre de usuario registrado en el restaurante.
        </small>
      </div>
    </div>
  )
}

export default Login
