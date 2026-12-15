import api from './api.js'

export async function obtenerPago(pedidoId) {
  const response = await api.get(`/api/pedidos/${pedidoId}/pago`)
  return response.data
}

export async function seleccionarMetodoPago(pedidoId, metodo, cuentaOrigen) {
  // cuentaOrigen: cuenta PSE (o celular) del cliente en una transferencia web (destino del reembolso).
  const response = await api.put(`/api/pedidos/${pedidoId}/pago/metodo`, null, {
    params: { metodo, ...(cuentaOrigen ? { cuentaOrigen } : {}) }
  })
  return response.data
}

export async function pagarTransferenciaSimulada(pedidoId, cuentaOrigen, banco) {
  // Simulación PSE: el backend da por pagada la transferencia del cliente (no hay pasarela real).
  const response = await api.post(`/api/pedidos/${pedidoId}/pago/transferencia-simulada`, null, {
    params: { cuentaOrigen, ...(banco ? { banco } : {}) }
  })
  return response.data
}

export async function pagarTarjetaSimulada(pedidoId, ultimos4) {
  // Simulación: los datos de la tarjeta no salen del navegador; solo los últimos 4 dígitos,
  // para que un eventual reembolso vuelva a la misma tarjeta.
  const response = await api.post(`/api/pedidos/${pedidoId}/pago/tarjeta-simulada`, null, {
    params: { ultimos4 }
  })
  return response.data
}

export async function registrarMontoEfectivo(pedidoId, montoRecibido) {
  const response = await api.put(`/api/pedidos/${pedidoId}/pago/efectivo`, null, {
    params: { montoRecibido }
  })
  return response.data
}

export async function confirmarPago(pedidoId) {
  const response = await api.post(`/api/pedidos/${pedidoId}/pago/confirmar`)
  return response.data
}

export async function cancelarPago(pedidoId) {
  const response = await api.post(`/api/pedidos/${pedidoId}/pago/cancelar`)
  return response.data
}

export async function registrarPagoEnLinea(pedidoId, monto, referencia, anticipo = false) {
  const params = new URLSearchParams()
  params.append('monto', String(monto))
  params.append('referencia', referencia)
  params.append('anticipo', String(anticipo))

  const response = await api.post(`/api/pedidos/${pedidoId}/pago/en-linea`, params)
  return response.data
}

