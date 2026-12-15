import { FiCreditCard } from 'react-icons/fi'
import { colores, radios, input } from '../styles/tokens.js'

const soloDigitos = (valor) => String(valor ?? '').replace(/\D/g, '')

const formatearNumero = (valor) => soloDigitos(valor).slice(0, 19).replace(/(.{4})/g, '$1 ').trim()

const formatearFecha = (valor) => {
  const digitos = soloDigitos(valor).slice(0, 4)
  return digitos.length <= 2 ? digitos : `${digitos.slice(0, 2)}/${digitos.slice(2)}`
}

export const TARJETA_VACIA = { numero: '', titular: '', fecha: '', cvc: '' }

/** Devuelve qué falta de la tarjeta simulada, o '' si está completa. */
export function faltantesTarjeta(t) {
  const faltan = []
  if (soloDigitos(t.numero).length < 13) faltan.push('el número de tarjeta')
  if (!t.titular.trim()) faltan.push('el nombre del titular')
  if (soloDigitos(t.fecha).length !== 4) faltan.push('la fecha de vencimiento')
  if (soloDigitos(t.cvc).length < 3) faltan.push('el CVC')
  return faltan.length ? `Falta completar: ${faltan.join(', ')}.` : ''
}

/**
 * Pago simulado: campos de tarjeta controlados por el padre. Los datos se validan
 * en el navegador y nunca se guardan ni se envían.
 */
function FormularioTarjeta({ valor, onChange }) {
  const campo = { ...input, width: '100%', padding: '0 10px' }
  const poner = (parte) => onChange({ ...valor, ...parte })

  return (
    <div style={{
      marginTop: '12px', padding: '14px', borderRadius: radios.md,
      border: `1px solid ${colores.borde}`, backgroundColor: colores.superficie
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        color: colores.texto, fontWeight: 600, fontSize: '13px', marginBottom: '10px'
      }}>
        <FiCreditCard aria-hidden="true" /> Datos de pago
      </div>

      <div className="mb-2">
        <label htmlFor="tarjeta-numero" className="form-label small fw-semibold">Número de tarjeta</label>
        <input id="tarjeta-numero" type="text" inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000"
          value={valor.numero} onChange={(e) => poner({ numero: formatearNumero(e.target.value) })} style={campo} />
      </div>
      <div className="mb-2">
        <label htmlFor="tarjeta-nombre" className="form-label small fw-semibold">Nombre del titular</label>
        <input id="tarjeta-nombre" type="text" autoComplete="off" placeholder="Nombre del titular"
          value={valor.titular} onChange={(e) => poner({ titular: e.target.value })} style={campo} />
      </div>
      <div className="row g-2">
        <div className="col-6">
          <label htmlFor="tarjeta-fecha" className="form-label small fw-semibold">Vence</label>
          <input id="tarjeta-fecha" type="text" inputMode="numeric" autoComplete="off" placeholder="MM/AA"
            value={valor.fecha} onChange={(e) => poner({ fecha: formatearFecha(e.target.value) })} style={campo} />
        </div>
        <div className="col-6">
          <label htmlFor="tarjeta-cvc" className="form-label small fw-semibold">CVC</label>
          <input id="tarjeta-cvc" type="password" inputMode="numeric" autoComplete="off" placeholder="123" maxLength={4}
            value={valor.cvc} onChange={(e) => poner({ cvc: soloDigitos(e.target.value).slice(0, 4) })} style={campo} />
        </div>
      </div>
      <small style={{ display: 'block', color: colores.textoSuave, marginTop: '8px', fontSize: '11.5px' }}>
        Simulación: no se hace ningún cobro y estos datos no se guardan ni se envían.
      </small>
    </div>
  )
}

export default FormularioTarjeta
