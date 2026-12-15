import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiBriefcase, FiEye, FiEyeOff, FiCheckCircle, FiChevronRight, FiEdit2, FiShoppingBag, FiUserPlus, FiXCircle } from 'react-icons/fi'
import { registrarCliente, registrarDueno } from '../services/clientes.js'
import { obtenerMensajeError } from '../services/mensajes.js'
import { colores, sombras, radios, btnPrimario, btnGhost, input } from '../styles/tokens.js'

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validar(datos) {
  if (!datos.nombre.trim()) return 'El nombre es obligatorio.'
  if (datos.nombre.trim().length < 3) return 'El nombre debe tener al menos 3 caracteres.'
  if (!datos.correo.trim()) return 'El correo es obligatorio.'
  if (!CORREO_VALIDO.test(datos.correo.trim())) return 'Ingresa un correo válido.'
  if (!datos.celular.trim()) return 'El celular es obligatorio.'
  if (!datos.direccion.trim()) return 'La dirección es obligatoria.'
  if (datos.contrasena.length < 6) return 'La contraseña debe tener al menos 6 caracteres.'
  if (datos.contrasena !== datos.confirmacion) return 'Las contraseñas no coinciden.'
  return ''
}

function Registro() {
  const navigate = useNavigate()
  const [tipoCuenta, setTipoCuenta] = useState(null)
  const [datos, setDatos] = useState({
    nombre: '',
    correo: '',
    celular: '',
    direccion: '',
    contrasena: '',
    confirmacion: ''
  })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [registrado, setRegistrado] = useState(false)
  const [verContrasena, setVerContrasena] = useState(false)

  const cambiar = (event) => {
    const { name, value } = event.target
    setDatos(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const enviar = async (event) => {
    event.preventDefault()
    if (enviando) return

    const mensajeValidacion = validar(datos)
    if (mensajeValidacion) {
      setError(mensajeValidacion)
      return
    }

    setEnviando(true)
    setError('')
    try {
      if (tipoCuenta === 'ADMINISTRADOR') {
        await registrarDueno({
          nombre: datos.nombre.trim(),
          correo: datos.correo.trim(),
          celular: datos.celular.trim(),
          direccion: datos.direccion.trim(),
          contrasena: datos.contrasena
        })
      } else {
        await registrarCliente({
          nombre: datos.nombre.trim(),
          correo: datos.correo.trim(),
          celular: datos.celular.trim(),
          direccion: datos.direccion.trim(),
          contrasena: datos.contrasena
        })
      }
      setRegistrado(true)
    } catch (err) {
      if ([404, 405, 501].includes(err?.response?.status)) {
        setError('El registro no está disponible en este momento. Comunícate con el restaurante para crear tu cuenta.')
      } else {
        setError(obtenerMensajeError(err, 'No fue posible completar el registro. Intenta nuevamente.'))
      }
    } finally {
      setEnviando(false)
    }
  }

  if (registrado) {
    return (
      <div style={{
        backgroundColor: colores.fondo, display: 'flex', alignItems: 'center',
        justifyContent: 'center', minHeight: '100vh', padding: '16px'
      }}>
        <div style={{
          width: '100%', maxWidth: '440px', padding: '2rem', borderRadius: `${radios.xl}px`,
          boxShadow: sombras.nivel3, background: colores.tarjeta, textAlign: 'center'
        }}>
          <FiCheckCircle size={38} style={{ color: colores.exito }} />
          <h4 className="mt-3" style={{ fontWeight: 700, color: colores.texto }}>
            {tipoCuenta === 'ADMINISTRADOR' ? 'Cuenta creada correctamente' : 'Cuenta creada'}
          </h4>
          <p style={{ color: colores.textoSuave, fontSize: '14px' }}>
            {tipoCuenta === 'ADMINISTRADOR'
              ? 'La cuenta del dueño del restaurante fue creada correctamente. Ya puedes iniciar sesión para gestionar tu restaurante.'
              : 'Tu cuenta está lista. Ya puedes hacer tus pedidos en NEXDINE.'}
          </p>
          <button
            type="button"
            className="btn w-100"
            style={{ ...btnPrimario }}
            onClick={() => navigate('/login')}
          >
            Continuar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      backgroundColor: colores.fondo, display: 'flex', alignItems: 'center',
      justifyContent: 'center', minHeight: '100vh', padding: '24px 16px'
    }}>
      <div style={{
        width: '100%', maxWidth: '480px', padding: '2rem', borderRadius: `${radios.xl}px`,
        boxShadow: sombras.nivel3, background: colores.tarjeta
      }}>
        <div className="text-center mb-4">
          <i className="fa-solid fa-utensils fa-2x" style={{ color: colores.primarioTexto }}></i>
          <h3 className="mt-2" style={{ color: colores.primarioTexto, fontWeight: 'bold', letterSpacing: '2px' }}>
            NEXDINE
          </h3>
          <p style={{ color: colores.textoSuave, margin: 0, fontSize: '14px' }}>
            {tipoCuenta === null ? 'Elige cómo vas a usar NEXDINE' : 'Completa tus datos para crear la cuenta'}
          </p>
        </div>

        {error && (
          <div role="alert" style={{
            backgroundColor: colores.errorFondo, color: colores.errorTexto,
            borderRadius: radios.sm, padding: '10px 12px', fontSize: '13px',
            marginBottom: '14px', display: 'flex', gap: '8px'
          }}>
            <FiXCircle style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        {tipoCuenta === null ? (
          <div role="group" aria-label="Tipo de cuenta" className="d-grid gap-2">
            {[
              { tipo: 'CLIENTE', Icono: FiShoppingBag, titulo: 'Quiero hacer pedidos', texto: 'Cuenta de cliente: pide, sigue tus pedidos y consulta tu historial.' },
              { tipo: 'ADMINISTRADOR', Icono: FiBriefcase, titulo: 'Soy dueño de un restaurante', texto: 'Cuenta de administrador: gestiona sucursales, menú, personal y reportes.' }
            ].map(({ tipo, Icono, titulo, texto }) => (
              <button
                key={tipo}
                type="button"
                className="btn w-100 text-start registro-opcion"
                onClick={() => setTipoCuenta(tipo)}
              >
                <span className="d-flex align-items-center gap-3">
                  <span style={{
                    width: '44px', height: '44px', borderRadius: '50%', backgroundColor: colores.mint,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    color: colores.primarioTexto, flexShrink: 0
                  }}>
                    <Icono size={20} aria-hidden="true" />
                  </span>
                  <span style={{ flex: 1 }}>
                    <strong className="d-block" style={{ color: colores.texto }}>{titulo}</strong>
                    <small style={{ color: colores.textoSuave }}>{texto}</small>
                  </span>
                  <FiChevronRight size={18} aria-hidden="true" style={{ color: colores.textoSuave, flexShrink: 0 }} />
                </span>
              </button>
            ))}
          </div>
        ) : (
        <form onSubmit={enviar} noValidate>
          <div className="d-flex align-items-center justify-content-between mb-3" style={{
            backgroundColor: colores.mint, borderRadius: radios.md, padding: '8px 12px'
          }}>
            <strong style={{ color: colores.primarioTexto, fontSize: '13.5px' }}>
              {tipoCuenta === 'ADMINISTRADOR' ? 'Cuenta de dueño de restaurante' : 'Cuenta de cliente'}
            </strong>
            <button
              type="button"
              className="btn btn-link p-0 d-flex align-items-center gap-1"
              style={{ color: colores.primarioTexto, fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}
              onClick={() => { setTipoCuenta(null); setError('') }}
            >
              <FiEdit2 size={13} aria-hidden="true" /> Cambiar
            </button>
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold" htmlFor="registro-nombre">Nombre completo</label>
            <input
              id="registro-nombre"
              type="text"
              name="nombre"
              className="form-control"
              style={input}
              value={datos.nombre}
              onChange={cambiar}
              autoComplete="name"
              placeholder="Como aparece en tu documento"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold" htmlFor="registro-correo">Correo</label>
            <input
              id="registro-correo"
              type="email"
              name="correo"
              className="form-control"
              style={input}
              value={datos.correo}
              onChange={cambiar}
              autoComplete="email"
              placeholder="tucorreo@ejemplo.com"
              required
            />
          </div>

          <div className="mb-3">
            <div>
              <label className="form-label fw-semibold" htmlFor="registro-celular">Celular</label>
              <input
                id="registro-celular"
                type="tel"
                name="celular"
                className="form-control"
                style={input}
                value={datos.celular}
                onChange={cambiar}
                autoComplete="tel"
                placeholder="3001234567"
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <div>
              <label className="form-label fw-semibold" htmlFor="registro-direccion">Dirección</label>
              <input
                id="registro-direccion"
                type="text"
                name="direccion"
                className="form-control"
                style={input}
                value={datos.direccion}
                onChange={cambiar}
                autoComplete="street-address"
                placeholder="Calle 10 # 5-20, barrio"
                required
              />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label className="form-label fw-semibold" htmlFor="registro-contrasena">Contraseña</label>
              <input
                id="registro-contrasena"
                type={verContrasena ? 'text' : 'password'}
                name="contrasena"
                className="form-control"
                style={input}
                value={datos.contrasena}
                onChange={cambiar}
                autoComplete="new-password"
                aria-describedby="registro-contrasena-ayuda"
                minLength={6}
                required
              />
              <small id="registro-contrasena-ayuda" style={{ color: colores.textoSuave }}>Mínimo 6 caracteres.</small>
            </div>
            <div className="col-sm-6">
              <label className="form-label fw-semibold" htmlFor="registro-confirmacion">Confirmar contraseña</label>
              <input
                id="registro-confirmacion"
                type={verContrasena ? 'text' : 'password'}
                name="confirmacion"
                className="form-control"
                style={input}
                value={datos.confirmacion}
                onChange={cambiar}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>
          </div>

          <button
            type="button"
            className="btn btn-link p-0 d-inline-flex align-items-center gap-2 mb-3"
            style={{ color: colores.textoSuave, fontSize: '13px', textDecoration: 'none' }}
            aria-pressed={verContrasena}
            onClick={() => setVerContrasena(v => !v)}
          >
            {verContrasena ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
            {verContrasena ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
          </button>

          <button
            type="submit"
            className="btn w-100 d-flex align-items-center justify-content-center gap-2"
            style={{ ...btnPrimario, minHeight: '46px' }}
            disabled={enviando}
          >
            {enviando ? (
              <>
                <span className="spinner-border spinner-border-sm"></span>
                Creando cuenta...
              </>
            ) : (
              <>
                <FiUserPlus /> Crear cuenta
              </>
            )}
          </button>
        </form>
        )}

        <div className="text-center mt-4 pt-3" style={{ borderTop: `1px solid ${colores.borde}` }}>
          <small style={{ color: colores.textoSuave, fontSize: '13.5px' }}>
            ¿Ya tienes cuenta? <Link to="/login" style={{ color: colores.secundario, fontWeight: 600 }}>Inicia sesión</Link>
          </small>
        </div>
      </div>
    </div>
  )
}

export default Registro
