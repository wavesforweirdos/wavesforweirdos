// Utilidades de movimiento compartidas por Lenis y GSAP.

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// "Intro" = el preloader inicial. Las animaciones de entrada esperan a que termine
// para no ocurrir tapadas por él. Sin preloader (otra ruta, recarga, reduced
// motion) ya está terminado desde el principio.
let introDone = false
const waiting = new Set()

export function markIntroDone() {
  introDone = true
  waiting.forEach((callback) => callback())
  waiting.clear()
}

// Ejecuta `callback` cuando acabe la intro (ya, si ya acabó). Devuelve la función de cancelar.
export function whenIntroDone(callback) {
  if (introDone) {
    callback()
    return () => {}
  }
  waiting.add(callback)
  return () => waiting.delete(callback)
}
