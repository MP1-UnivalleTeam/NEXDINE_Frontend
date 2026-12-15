import { useEffect, useState } from 'react'
import { FiCheckCircle, FiClock, FiInfo } from 'react-icons/fi'
import { obtenerEstadoReembolso } from '../services/reembolsos.js'
import { formatearDinero } from '../utils/dinero.js'
import { colores, radios } from '../styles/tokens.js'

const COMO_PAGO = { NEQUI: 'transferencia', TARJETA: 'tarjeta', EFECTIVO: 'efectivo' }

function adonde(info) {
  if (info.metodo === 'NEQUI') return info.destino ? `a tu Nequi ${info.destino}` : 'por Nequi (el restaurante te pedirá el número)'
  if (info.metodo === 'TARJETA') return 'a la misma tarjeta con la que pagaste'
  return 'en efectivo en el restaurante'
}

/**
 * RF032: explica al cliente qué pasa con su dinero.
 * modo "cancelar": antes de cancelar (incluye "no se te cobró nada").
 * modo "resumen": después de cancelar, con el estado del reembolso.
 */
function AvisoReembolso({ pedidoId, modo = 'resumen', notaPersonal = '', compacto = false }) {
  const [info, setInfo] = useState(null)

  useEffect(() => {
    if (!pedidoId) return undefined
    let activo = true
    obtenerEstadoReembolso(pedidoId).then(d => { if (activo) setInfo(d) }).catch(() => {})
    return () => { activo = false }
  }, [pedidoId])

  if (!info) return null
  if (info.estado === 'NO_APLICA' && modo === 'resumen' && !compacto) return null
  if (info.estado === 'PREVISTO' && modo === 'resumen') return null

  const monto = info.monto != null ? formatearDinero(info.monto) : ''
  let Icono = FiInfo
  let colorFondo = colores.infoFondo
  let colorTexto = colores.infoTexto
  let texto
  switch (info.estado) {
    case 'NO_APLICA':
      texto = 'No se te ha cobrado nada, así que no hay nada que reembolsar.'
      break
    case 'PREVISTO':
      texto = `Pagaste ${monto} por ${COMO_PAGO[info.metodo]}. Si cancelas, te lo devolvemos ${adonde(info)}.`
      break
    case 'PENDIENTE':
      Icono = FiClock; colorFondo = colores.advertenciaFondo; colorTexto = colores.advertenciaTexto
      texto = `Tu reembolso de ${monto} ${adonde(info)} está pendiente: el restaurante lo procesará pronto.`
      break
    case 'EN_PROCESO':
      Icono = FiClock; colorFondo = colores.advertenciaFondo; colorTexto = colores.advertenciaTexto
      texto = `Tu reembolso de ${monto} ${adonde(info)} está en proceso.`
      break
    case 'COMPLETADO':
      Icono = FiCheckCircle; colorFondo = colores.exitoFondo; colorTexto = colores.exitoTexto
      texto = `Te devolvimos ${monto} ${adonde(info)}.`
      break
    default:
      return null
  }

  return (
    <div role="status" style={{
      backgroundColor: colorFondo, color: colorTexto, borderRadius: radios.sm,
      padding: '10px 12px', fontSize: '13px', marginBottom: compacto ? 0 : '14px', display: 'flex', gap: '8px'
    }}>
      <Icono style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
      <span>
        {texto}
        {notaPersonal && info.estado !== 'NO_APLICA' && <><br />{notaPersonal}</>}
      </span>
    </div>
  )
}

export default AvisoReembolso
