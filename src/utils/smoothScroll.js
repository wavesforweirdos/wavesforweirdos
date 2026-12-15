// Instancia compartida de Lenis (la crea useSmoothScroll). Los componentes que
// necesitan desplazarse a un elemento pasan por aquí: con Lenis activo el scroll
// nativo (scrollIntoView) pelearía con la inercia.

let lenis = null

export function setLenis(instance) {
  lenis = instance
}

export function getLenis() {
  return lenis
}

// Baja hasta `element` respetando su scroll-margin-top (la misma regla CSS vale
// para el scroll nativo y para Lenis).
export function scrollToElement(element) {
  if (!element) return
  if (lenis) {
    const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0
    lenis.scrollTo(element, { offset: -margin })
  } else {
    element.scrollIntoView({ behavior: 'auto', block: 'start' })
  }
}
