import { colores } from '../styles/tokens.js'

export const ESTADOS_PAGO = {
  SIN_PAGO: {
    valor: 'SIN_PAGO',
    etiqueta: 'Sin pago',
    fondo: colores.superficie,
    texto: colores.textoSuave
  },
  PENDIENTE: {
    valor: 'PENDIENTE',
    etiqueta: 'Pago pendiente',
    fondo: colores.advertenciaFondo,
    texto: colores.advertenciaTexto
  },
  PARCIAL: {
    valor: 'PARCIAL',
    etiqueta: 'Pago parcial',
    fondo: colores.advertenciaFondo,
    texto: colores.advertenciaTexto
  },
  APROBADO: {
    valor: 'APROBADO',
    etiqueta: 'Pagado',
    fondo: colores.exitoFondo,
    texto: colores.exitoTexto
  },
  RECHAZADO: {
    valor: 'RECHAZADO',
    etiqueta: 'Pago rechazado',
    fondo: colores.errorFondo,
    texto: colores.errorTexto
  },
  CANCELADO: {
    valor: 'CANCELADO',
    etiqueta: 'Pago cancelado',
    fondo: colores.errorFondo,
    texto: colores.errorTexto
  }
}

const ALIAS_ESTADO = {
  PAGADO: 'APROBADO',
  APROBADO: 'APROBADO',
  PENDIENTE: 'PENDIENTE',
  PARCIAL: 'PARCIAL',
  RECHAZADO: 'RECHAZADO',
  CANCELADO: 'CANCELADO'
}

export const METODOS_PAGO = {
  EFECTIVO: {
    valor: 'EFECTIVO',
    etiqueta: 'Efectivo',
    descripcion: 'Pago en efectivo al recibir o recoger el pedido.'
  },
  TARJETA: {
    valor: 'TARJETA',
    etiqueta: 'Tarjeta',
    descripcion: 'Pagas ahora con tarjeta débito o crédito. Si hay reembolso, vuelve a esta misma tarjeta.'
  },
  TRANSFERENCIA: {
    valor: 'TRANSFERENCIA',
    etiqueta: 'Transferencia',
    descripcion: 'Pagas ahora por PSE desde tu banco. Si hay reembolso, vuelve a la misma cuenta.'
  }
}

const METODOS_POR_SERVICIO = {
  DOMICILIO: ['EFECTIVO', 'TRANSFERENCIA', 'TARJETA'],
  PARA_LLEVAR: ['EFECTIVO', 'TRANSFERENCIA', 'TARJETA']
}

export function normalizarEstadoPago(estado) {
  const clave = String(estado || '').trim().toUpperCase()
  if (!clave) return 'SIN_PAGO'
  return ALIAS_ESTADO[clave] || clave
}

export function estaPagado(estado) {
  return normalizarEstadoPago(estado) === 'APROBADO'
}

export function pagoCancelable(estado) {
  return ['PENDIENTE', 'PARCIAL', 'APROBADO'].includes(normalizarEstadoPago(estado))
}

export function infoEstadoPago(estado) {
  const clave = normalizarEstadoPago(estado)
  return ESTADOS_PAGO[clave] || {
    valor: clave,
    etiqueta: clave.replaceAll('_', ' ').toLowerCase(),
    fondo: colores.superficie,
    texto: colores.textoSuave
  }
}

/** Bancos y billeteras disponibles por PSE (transferencia desde la web). */
export const BANCOS_PSE = [
  'Bancolombia', 'Banco de Bogotá', 'Davivienda', 'BBVA Colombia', 'Banco de Occidente',
  'Banco Popular', 'Banco AV Villas', 'Banco Caja Social', 'Scotiabank Colpatria',
  'Banco Agrario', 'Banco Itaú', 'Banco Falabella', 'Banco Pichincha', 'Bancoomeva',
  'Banco GNB Sudameris', 'Banco Finandina', 'Banco Serfinanza', 'Lulo Bank', 'Nu Colombia',
  'Nequi', 'Daviplata'
]

export function metodosPagoParaServicio(tipoServicio) {
  const claves = METODOS_POR_SERVICIO[tipoServicio] || METODOS_POR_SERVICIO.PARA_LLEVAR
  return claves.map(clave => METODOS_PAGO[clave])
}

const ETIQUETAS_LEGADO = {
  ONLINE: 'Pago en línea',
  PAGO_EN_LINEA: 'Pago en línea',
  CONTRA_ENTREGA: 'Método anterior'
}

export function etiquetaMetodoPago(metodo) {
  const clave = String(metodo || '').trim().toUpperCase()
  return METODOS_PAGO[clave]?.etiqueta || ETIQUETAS_LEGADO[clave] || 'Sin seleccionar'
}

export function esPagoEnLinea(metodo) {
  return String(metodo || '').trim().toUpperCase() === 'PAGO_EN_LINEA'
}

export function esBackendPagoNoDisponible(err) {
  return [404, 405, 501].includes(err?.response?.status)
}

export function pagoDesdePedido(pedido) {
  if (!pedido) return null
  return {
    id: pedido.id,
    numeroSeguimiento: pedido.numeroSeguimiento,
    estado: pedido.estado,
    tipoServicio: pedido.tipoServicio,
    total: pedido.total,
    pagoMetodo: pedido.pagoMetodo || '',
    pagoEstado: pedido.pagoEstado || '',
    pagoImporteRecibido: pedido.pagoImporteRecibido || 0,
    pagoCambio: pedido.pagoCambio || 0,
    pagoReferencia: pedido.pagoReferencia || '',
    pagoAnticipo: Boolean(pedido.pagoAnticipo)
  }
}

export function resumirPagosMesa(pedidos) {
  const lista = Array.isArray(pedidos) ? pedidos : []
  const total = lista.reduce((suma, pedido) => suma + Number(pedido.total || 0), 0)
  const pagados = lista.filter(pedido => estaPagado(pedido.pagoEstado)).length
  const pendientes = lista.length - pagados

  let estado = 'SIN_PAGO'
  if (lista.length > 0 && pendientes === 0) {
    estado = 'APROBADO'
  } else if (lista.some(pedido => normalizarEstadoPago(pedido.pagoEstado) === 'PENDIENTE')) {
    estado = 'PENDIENTE'
  } else if (lista.some(pedido => normalizarEstadoPago(pedido.pagoEstado) === 'PARCIAL')) {
    estado = 'PARCIAL'
  } else if (lista.some(pedido => ['RECHAZADO', 'CANCELADO'].includes(normalizarEstadoPago(pedido.pagoEstado)))) {
    estado = 'RECHAZADO'
  } else if (lista.some(pedido => pedido.pagoEstado)) {
    estado = 'PENDIENTE'
  }

  return { cantidad: lista.length, total, pagados, pendientes, estado }
}
