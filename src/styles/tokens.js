/**
 * Tokens del sistema visual NEXDINE ("Forest Culinary Precision").
 *
 * Fuente: stitch/forest_culinary_precision/DESIGN.md
 * Centraliza colores, sombras, radios y estilos compartidos para que
 * ninguna pantalla introduzca colores propios fuera de esta guía.
 */

/**
 * Los colores son variables CSS (definidas en design.css) para que el modo
 * oscuro (RF026) y el color de acento del perfil (RF029) cambien toda la
 * interfaz sin tocar cada pantalla. Los valores claros originales están en
 * los comentarios.
 */
export const colores = {
  // Identidad
  primario: 'var(--nx-primario)',          // #1A3C34 Verde bosque profundo (el original del proyecto): navbar, CTAs, marcas
  primarioTexto: 'var(--nx-primario-texto)', // El mismo verde como texto o ícono; más claro en modo oscuro
  secundario: 'var(--nx-secundario)',      // #2D6A4F Verde interactivo: hover, acciones secundarias
  mint: 'var(--nx-mint)',                  // #E8F5E9 Superficie suave: selección activa, contadores

  // Neutrales
  fondo: 'var(--nx-fondo)',                // #F8FAFC Lienzo general
  superficie: 'var(--nx-superficie)',      // #F1F5F9 Superficies secundarias
  tarjeta: 'var(--nx-tarjeta)',            // #FFFFFF Tarjetas y modales
  borde: 'var(--nx-borde)',                // #E2E8F0 Bordes discretos

  // Texto
  texto: 'var(--nx-texto)',                // #1E293B
  textoSuave: 'var(--nx-texto-suave)',     // #64748B
  textoSuaveClaro: 'var(--nx-texto-suave-claro)', // #94A3B8

  // Semánticos
  exito: '#10B981',
  exitoFondo: 'var(--nx-exito-fondo)',     // #DCFCE7
  exitoTexto: 'var(--nx-exito-texto)',     // #166534
  advertencia: '#F59E0B',
  advertenciaFondo: 'var(--nx-advertencia-fondo)', // #FEF3C7
  advertenciaTexto: 'var(--nx-advertencia-texto)', // #92400E
  error: 'var(--nx-error)',               // #DC2626 claro, #F87171 oscuro: legible como texto o ícono
  errorFondo: 'var(--nx-error-fondo)',     // #FEE2E2
  errorTexto: 'var(--nx-error-texto)',     // #991B1B
  errorBorde: 'var(--nx-error-borde)',     // #FECACA
  exitoBorde: 'var(--nx-exito-borde)',     // #A7F3D0
  infoFondo: 'var(--nx-info-fondo)',       // #EFF6FF
  infoTexto: 'var(--nx-info-texto)',       // #1D4ED8
  infoBorde: 'var(--nx-info-borde)',       // #BFDBFE

  // Barra lateral
  sidebar: 'var(--nx-sidebar)'
}

export const sombras = {
  nivel1: '0px 1px 3px rgba(17, 54, 46, 0.05), 0px 1px 2px rgba(17, 54, 46, 0.03)',
  nivel2: '0px 4px 6px -1px rgba(17, 54, 46, 0.08), 0px 2px 4px -2px rgba(17, 54, 46, 0.04)',
  nivel3: '0px 20px 25px -5px rgba(17, 54, 46, 0.12), 0px 8px 10px -6px rgba(17, 54, 46, 0.08)',
  backdrop: 'rgba(17, 54, 46, 0.35)'
}

export const radios = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999
}

/** Tarjeta base (nivel 1 de elevación). */
export const tarjeta = {
  background: colores.tarjeta,
  border: `1px solid ${colores.borde}`,
  borderRadius: radios.lg,
  boxShadow: sombras.nivel1
}

/** Botón primario (CTA verde bosque). */
export const btnPrimario = {
  backgroundColor: colores.primario,
  color: '#FFFFFF',
  border: `1px solid ${colores.primario}`,
  borderRadius: radios.sm,
  fontWeight: 600,
  minHeight: '48px',
  transition: 'background-color 150ms ease, box-shadow 150ms ease, transform 160ms cubic-bezier(0.23, 1, 0.32, 1)'
}

/** Botón secundario / fantasma. */
export const btnGhost = {
  backgroundColor: colores.tarjeta,
  color: colores.primarioTexto,
  border: `1px solid ${colores.borde}`,
  borderRadius: radios.sm,
  fontWeight: 600,
  minHeight: '44px',
  transition: 'background-color 150ms ease, border-color 150ms ease, transform 160ms cubic-bezier(0.23, 1, 0.32, 1)'
}

/** Botón mint (agregar sugerencias / acciones suaves). */
export const btnMint = {
  backgroundColor: colores.mint,
  color: colores.primarioTexto,
  border: `1px solid ${colores.borde}`,
  borderRadius: radios.sm,
  fontWeight: 600,
  minHeight: '44px'
}

/** Campo de entrada (48px, foco visual consistente). */
export const input = {
  height: '48px',
  border: `1px solid ${colores.borde}`,
  borderRadius: radios.sm,
  backgroundColor: colores.tarjeta,
  color: colores.texto,
  fontSize: '14px'
}

/** Backdrop de modales (verde con desenfoque, nivel 3). */
export const backdrop = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  backgroundColor: sombras.backdrop,
  backdropFilter: 'blur(4px)',
  zIndex: 1040
}

/** Etiqueta de estado tipo píldora. */
export function estiloBadge(fondo, texto) {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    height: '24px',
    padding: '0 10px',
    borderRadius: radios.full,
    backgroundColor: fondo,
    color: texto,
    fontSize: '12px',
    fontWeight: 600,
    letterSpacing: '0.01em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap'
  }
}

/** Cifras tabulares para precios (alineación vertical de listas). */
export const cifrasTabulares = {
  fontFeatureSettings: '"tnum" 1, "cv05" 1'
}

/** Truncado a N líneas (descripciones de tarjetas de comida). */
export const lineasMax = (n) => ({
  display: '-webkit-box',
  WebkitLineClamp: n,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden'
})
