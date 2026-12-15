/**
 * Accesibilidad común de todos los modales (role="dialog" + aria-modal):
 * al abrir mueve el foco adentro, atrapa Tab, cierra con Escape (como un clic
 * en el fondo) y al cerrar devuelve el foco a quien lo abrió. Un solo lugar
 * en vez de repetirlo en cada modal.
 */
const SELECTOR_MODAL = '[role="dialog"][aria-modal="true"]'
const SELECTOR_FOCO = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const abiertos = [] // { modal, previo }

const visibles = (modal) => [...modal.querySelectorAll(SELECTOR_FOCO)].filter(el => el.offsetParent !== null)

function alAbrir(modal) {
  if (abiertos.some(a => a.modal === modal)) return
  abiertos.push({ modal, previo: document.activeElement })
  if (!modal.hasAttribute('tabindex')) modal.setAttribute('tabindex', '-1')
  // Primero un campo de texto si lo hay; si no, el primer control; si no, el modal.
  const campos = visibles(modal)
  const destino = campos.find(el => /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) || campos.find(el => !el.getAttribute('aria-label')?.match(/cerrar/i)) || modal
  destino.focus({ preventScroll: true })
}

function alCerrar(modal) {
  const i = abiertos.findIndex(a => a.modal === modal)
  if (i === -1) return
  const [{ previo }] = abiertos.splice(i, 1)
  if (previo && document.contains(previo)) previo.focus({ preventScroll: true })
}

function alTeclear(evento) {
  const actual = abiertos[abiertos.length - 1]
  if (!actual) return
  const { modal } = actual

  if (evento.key === 'Escape' && !evento.defaultPrevented) {
    // El fondo oscuro es el elemento anterior al modal y ya sabe si se puede cerrar.
    const fondo = modal.previousElementSibling
    if (fondo && !modal.contains(fondo)) {
      // Solo cierra el de encima: evita que los Escape locales de modales de abajo se disparen también.
      evento.stopPropagation()
      fondo.click()
    }
    return
  }

  if (evento.key !== 'Tab') return
  const controles = visibles(modal)
  if (controles.length === 0) { evento.preventDefault(); return }
  const primero = controles[0]
  const ultimo = controles[controles.length - 1]
  if (!modal.contains(document.activeElement)) { evento.preventDefault(); primero.focus() }
  else if (evento.shiftKey && document.activeElement === primero) { evento.preventDefault(); ultimo.focus() }
  else if (!evento.shiftKey && document.activeElement === ultimo) { evento.preventDefault(); primero.focus() }
}

export function iniciarFocoModal() {
  const revisar = () => {
    const presentes = new Set(document.querySelectorAll(SELECTOR_MODAL))
    presentes.forEach(alAbrir)
    abiertos.filter(a => !presentes.has(a.modal)).forEach(a => alCerrar(a.modal))
  }
  new MutationObserver(revisar).observe(document.body, { childList: true, subtree: true })
  document.addEventListener('keydown', alTeclear)
  // Evita que la página de fondo se desplace mientras hay un modal abierto.
  new MutationObserver(() => {
    document.body.style.overflow = abiertos.length ? 'hidden' : ''
  }).observe(document.body, { childList: true, subtree: true })
}
