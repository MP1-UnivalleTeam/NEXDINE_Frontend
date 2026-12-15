import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/design.css'
import { iniciarTema } from './utils/tema.js'
import { iniciarFocoModal } from './utils/focoModal.js'

iniciarTema()

// Despierta el servidor (Render en plan gratuito duerme tras 15 min) mientras el usuario aún lee la pantalla.
fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/check`, { credentials: 'include' }).catch(() => {})
iniciarFocoModal()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
