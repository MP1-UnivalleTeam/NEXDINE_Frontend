import { useEffect, useState } from 'react'
import { FiClock, FiCopy, FiX } from 'react-icons/fi'
import { obtenerHorarios, guardarHorarios } from '../services/horarios.js'
import { colores, radios, sombras, tarjeta, btnPrimario, btnGhost, input, estiloBadge } from '../styles/tokens.js'

// 1 = lunes … 7 = domingo (igual que el backend).
export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

function semanaPorDefecto() {
  return DIAS.map((_, i) => ({ diaSemana: i + 1, horaApertura: '11:00', horaCierre: '22:00', activo: true }))
}

function combinar(guardados) {
  const base = semanaPorDefecto()
  if (!Array.isArray(guardados) || guardados.length === 0) return base
  return base.map(dia => {
    const g = guardados.find(h => h.diaSemana === dia.diaSemana)
    return g ? { ...g } : { ...dia, activo: false }
  })
}

/** Etiqueta del estado actual de la sucursal (abierta, cerrada o sin horario). */
export function BadgeHorario({ estado }) {
  if (!estado) return null
  if (!estado.configurado) {
    return <span style={estiloBadge(colores.advertenciaFondo, colores.advertenciaTexto)}>Sin horario: siempre abierta</span>
  }
  return estado.abiertoAhora
    ? <span style={estiloBadge(colores.exitoFondo, colores.exitoTexto)}>Abierta ahora</span>
    : <span style={estiloBadge(colores.errorFondo, colores.errorTexto)}>Cerrada ahora</span>
}

/** RF044: el administrador define los horarios de atención de una sucursal. */
function ModalHorarios({ sucursal, onCerrar, onGuardado }) {
  const [semana, setSemana] = useState(semanaPorDefecto())
  const [estado, setEstado] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerHorarios(sucursal.id)
      .then(datos => {
        setEstado(datos)
        setSemana(combinar(datos.horarios))
      })
      .catch(err => setError(err.response?.data?.error || 'No fue posible cargar los horarios.'))
      .finally(() => setCargando(false))
  }, [sucursal.id])

  useEffect(() => {
    const manejarEscape = (e) => { if (e.key === 'Escape' && !guardando) onCerrar() }
    window.addEventListener('keydown', manejarEscape)
    return () => window.removeEventListener('keydown', manejarEscape)
  }, [guardando, onCerrar])

  const cambiar = (diaSemana, campo, valor) =>
    setSemana(prev => prev.map(d => (d.diaSemana === diaSemana ? { ...d, [campo]: valor } : d)))

  const copiarLunes = () => {
    const lunes = semana[0]
    setSemana(prev => prev.map(d => ({ ...d, horaApertura: lunes.horaApertura, horaCierre: lunes.horaCierre })))
  }

  const guardar = async () => {
    const invalido = semana.find(d => d.activo && d.horaApertura === d.horaCierre)
    if (invalido) {
      setError(`Horario inválido: el ${DIAS[invalido.diaSemana - 1].toLowerCase()} la apertura y el cierre no pueden ser iguales.`)
      return
    }
    setGuardando(true)
    setError('')
    try {
      const datos = await guardarHorarios(sucursal.id, semana)
      onGuardado(sucursal.id, datos)
    } catch (err) {
      setError(err.response?.data?.error || 'No fue posible guardar los horarios.')
      setGuardando(false)
    }
  }

  return (
    <>
      <div onClick={() => !guardando && onCerrar()} style={{
        position: 'fixed', inset: 0, backgroundColor: sombras.backdrop, backdropFilter: 'blur(4px)', zIndex: 1040
      }} />
      <div className="modal show" style={{ display: 'block', zIndex: 1050 }} tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="titulo-horarios">
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" style={{ maxWidth: '620px' }}>
          <div style={{ ...tarjeta, boxShadow: sombras.nivel3, overflow: 'hidden', width: '100%', display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 3.5rem)' }}>
            <div style={{ padding: '20px 24px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div style={{
                  width: '38px', height: '38px', borderRadius: radios.md, flexShrink: 0,
                  backgroundColor: colores.mint, color: colores.primarioTexto,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <FiClock size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <h5 id="titulo-horarios" style={{ margin: 0, fontWeight: 700, color: colores.texto }}>Horario de atención</h5>
                  <small style={{ color: colores.textoSuave }}>{sucursal.nombre}</small>
                </div>
              </div>
              <button type="button" onClick={onCerrar} disabled={guardando} aria-label="Cerrar" style={{
                border: 'none', background: 'transparent', color: colores.textoSuave, cursor: 'pointer',
                fontSize: '18px', minWidth: '44px', minHeight: '44px'
              }}>
                <FiX />
              </button>
            </div>

            <div style={{ padding: '0 24px 16px', overflowY: 'auto' }}>
              <small style={{ color: colores.textoSuave, display: 'block', marginBottom: '12px' }}>
                Fuera de este horario el menú avisa que la sucursal está cerrada y no recibe pedidos.
              </small>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <BadgeHorario estado={estado} />
                <button type="button" className="btn" onClick={copiarLunes} disabled={cargando} style={{ ...btnGhost, minHeight: '40px', fontSize: '13px' }}>
                  <FiCopy style={{ marginRight: '6px' }} /> Copiar el lunes a todos
                </button>
              </div>

              {error && (
                <div role="alert" style={{ backgroundColor: colores.errorFondo, color: colores.errorTexto, borderRadius: radios.sm, padding: '10px 12px', fontSize: '13px', marginBottom: '12px' }}>
                  {error}
                </div>
              )}

              {cargando ? (
                <div role="status" style={{ padding: '32px', textAlign: 'center' }}>
                  <div className="spinner-border" style={{ color: colores.primarioTexto }}></div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {semana.map(d => (
                    <div key={d.diaSemana} style={{
                      display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '8px 12px',
                      borderRadius: radios.md, backgroundColor: d.activo ? colores.superficie : 'transparent', border: `1px solid ${colores.borde}`
                    }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '130px', fontWeight: 600, color: colores.texto, cursor: 'pointer', margin: 0, minHeight: '40px' }}>
                        <input type="checkbox" checked={d.activo} onChange={(e) => cambiar(d.diaSemana, 'activo', e.target.checked)} style={{ width: '18px', height: '18px' }} />
                        {DIAS[d.diaSemana - 1]}
                      </label>
                      {d.activo ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <input type="time" aria-label={`Apertura del ${DIAS[d.diaSemana - 1]}`} value={d.horaApertura} onChange={(e) => cambiar(d.diaSemana, 'horaApertura', e.target.value)} style={{ ...input, height: '40px', padding: '0 10px' }} />
                          <span style={{ color: colores.textoSuave }}>a</span>
                          <input type="time" aria-label={`Cierre del ${DIAS[d.diaSemana - 1]}`} value={d.horaCierre} onChange={(e) => cambiar(d.diaSemana, 'horaCierre', e.target.value)} style={{ ...input, height: '40px', padding: '0 10px' }} />
                          {d.horaCierre < d.horaApertura && <small style={{ color: colores.textoSuave }}>Cierra al día siguiente</small>}
                        </div>
                      ) : (
                        <span style={{ color: colores.textoSuave, fontSize: '13.5px' }}>Cerrado</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{
              borderTop: `1px solid ${colores.borde}`, backgroundColor: colores.superficie,
              padding: '14px 24px', display: 'flex', justifyContent: 'flex-end', gap: '10px'
            }}>
              <button type="button" className="btn" onClick={onCerrar} disabled={guardando} style={{ ...btnGhost, minHeight: '44px', padding: '0 16px' }}>
                Cancelar
              </button>
              <button type="button" className="btn" onClick={guardar} disabled={guardando || cargando} style={{ ...btnPrimario, minHeight: '44px', padding: '0 16px' }}>
                {guardando ? 'Guardando…' : 'Guardar horario'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default ModalHorarios
