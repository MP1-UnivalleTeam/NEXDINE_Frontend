import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || ''

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30000
})

// /api/auth/me lo piden el guardián de rutas y cada pantalla: se comparte la
// misma respuesta durante unos segundos para no repetir 3 llamadas por clic.
const VIGENCIA_SESION_MS = 5000
let sesionEnCurso = null
let sesionVigenteHasta = 0
let ultimoUsuario = null

export const usuarioEnCache = () => ultimoUsuario
const olvidarSesion = () => { sesionEnCurso = null; sesionVigenteHasta = 0 }

const get = api.get.bind(api)
api.get = (url, config) => {
  if (url === '/logout') { ultimoUsuario = null; olvidarSesion() }
  if (url !== '/api/auth/me') return get(url, config)
  if (!sesionEnCurso || Date.now() > sesionVigenteHasta) {
    sesionVigenteHasta = Date.now() + VIGENCIA_SESION_MS
    sesionEnCurso = get(url, config)
      .then(respuesta => { ultimoUsuario = respuesta.data; return respuesta })
      .catch(error => { ultimoUsuario = null; olvidarSesion(); throw error })
  }
  return sesionEnCurso
}

// Cualquier cambio (perfil, login…) invalida la sesión compartida.
for (const metodo of ['post', 'put', 'patch', 'delete']) {
  const original = api[metodo].bind(api)
  api[metodo] = (...args) => {
    olvidarSesion()
    return original(...args).then(r => { window.dispatchEvent(new Event('nexdine:cambio')); return r })
  }
}

export default api
