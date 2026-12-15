import { useEffect, useRef, useState } from 'react'
import { colores, sombras, tarjeta, btnPrimario, btnGhost, input } from '../styles/tokens.js'

/**
 * Sustituye window.confirm / window.prompt por un diálogo propio, accesible y
 * del mismo estilo que el resto. Se usa con await desde cualquier lugar:
 *   if (!await confirmar({ mensaje: '¿Eliminar…?', peligro: true })) return
 *   const texto = await pedirTexto({ titulo: '…', etiqueta: '…' })  // null = canceló
 * <DialogoGlobal /> se monta una sola vez en App.
 */
let abrir = null

const sinHost = () => Promise.resolve(null)
export const confirmar = (opciones) => (abrir ? abrir({ tipo: 'confirmar', ...opciones }).then(Boolean) : sinHost())
export const pedirTexto = (opciones) => (abrir ? abrir({ tipo: 'texto', ...opciones }) : sinHost())

function DialogoGlobal() {
  const [dialogo, setDialogo] = useState(null)
  const [valor, setValor] = useState('')
  const resolver = useRef(null)

  useEffect(() => {
    abrir = (opciones) => new Promise(resolve => {
      resolver.current?.(opciones.tipo === 'texto' ? null : false) // reemplaza uno pendiente
      resolver.current = resolve
      setValor(opciones.valor || '')
      setDialogo(opciones)
    })
    return () => { abrir = null }
  }, [])

  if (!dialogo) return null
  const esTexto = dialogo.tipo === 'texto'

  const cerrar = (resultado) => {
    resolver.current?.(resultado)
    resolver.current = null
    setDialogo(null)
  }
  const cancelar = () => cerrar(esTexto ? null : false)
  const aceptar = (e) => {
    e.preventDefault()
    cerrar(esTexto ? valor : true)
  }

  return (
    <>
      <div onClick={cancelar} style={{ position: 'fixed', inset: 0, backgroundColor: sombras.backdrop, backdropFilter: 'blur(4px)', zIndex: 1080 }} />
      <div className="modal show" style={{ display: 'block', zIndex: 1090 }} role="dialog" aria-modal="true" aria-labelledby="dialogo-global-titulo">
        <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '420px' }}>
          <form onSubmit={aceptar} style={{ ...tarjeta, boxShadow: sombras.nivel3, width: '100%', padding: '22px' }}>
            <h5 id="dialogo-global-titulo" style={{ margin: '0 0 6px', fontWeight: 700, color: colores.texto }}>
              {dialogo.titulo || (esTexto ? 'Escribe un dato' : 'Confirma la acción')}
            </h5>
            {dialogo.mensaje && <p style={{ margin: '0 0 14px', color: colores.textoSuave, fontSize: '14px' }}>{dialogo.mensaje}</p>}
            {esTexto && (
              <div style={{ marginBottom: '14px' }}>
                {dialogo.etiqueta && <label htmlFor="dialogo-global-campo" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: colores.texto }}>{dialogo.etiqueta}</label>}
                <input id="dialogo-global-campo" type={dialogo.entrada || 'text'} value={valor} onChange={e => setValor(e.target.value)}
                  placeholder={dialogo.placeholder} autoComplete="off" className="form-control" style={{ ...input, minHeight: '44px' }} />
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: esTexto ? 0 : '18px' }}>
              <button type="button" className="btn" onClick={cancelar} style={{ ...btnGhost, minHeight: '44px' }}>Cancelar</button>
              <button type="submit" className="btn" style={{ ...btnPrimario, minHeight: '44px', ...(dialogo.peligro ? { backgroundColor: '#B91C1C', borderColor: '#B91C1C', color: '#fff' } : {}) }}>
                {dialogo.confirmar || 'Aceptar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default DialogoGlobal
