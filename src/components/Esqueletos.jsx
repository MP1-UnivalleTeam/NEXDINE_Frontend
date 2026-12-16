import { colores, tarjeta } from '../styles/tokens.js'

/**
 * Marcadores de carga con la forma del contenido: la pantalla no "salta"
 * cuando llegan los datos y se entiende qué viene (menú lateral + tarjetas).
 */
const bloque = (alto, ancho = '100%') => <div className="nx-skeleton" style={{ height: alto, width: ancho }} />

export function EsqueletoLista({ filas = 4, etiqueta = 'Cargando…' }) {
  return (
    <div role="status" aria-label={etiqueta} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} style={{ ...tarjeta, padding: '16px', display: 'flex', gap: '14px', alignItems: 'center' }}>
          {bloque('44px', '44px')}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {bloque('14px', `${60 - (i % 3) * 12}%`)}
            {bloque('12px', `${38 + (i % 2) * 14}%`)}
          </div>
          {bloque('32px', '84px')}
        </div>
      ))}
      <span className="visually-hidden">{etiqueta}</span>
    </div>
  )
}

/** Pantalla completa mientras se conoce la sesión: respeta el hueco del menú lateral. */
export function PantallaCarga({ conMenu = true }) {
  return (
    <div className="nexdine-shell" role="status" aria-label="Cargando" style={{ display: 'flex', minHeight: '100vh', backgroundColor: colores.fondo }}>
      {conMenu && <div className="d-none d-lg-block" style={{ width: '260px', flexShrink: 0, backgroundColor: colores.sidebar, opacity: 0.9 }} />}
      <main style={{ flex: 1, padding: '32px', maxWidth: '100%' }}>
        <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {bloque('14px', '160px')}
          {bloque('30px', 'min(320px, 70%)')}
        </div>
        <EsqueletoLista filas={4} />
      </main>
      <span className="visually-hidden">Cargando</span>
    </div>
  )
}
