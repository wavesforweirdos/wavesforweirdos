// Navegación con View Transitions: el navegador anima solo el movimiento de los
// elementos que comparten `view-transition-name` entre las dos páginas (p. ej. el
// título "proyectos." al pasar del listado a la ficha). Si el navegador no lo
// soporta, o el usuario prefiere menos movimiento, se navega sin animación.

let pendingResolve = null
let activeTransition = null
let titleShift = false

// Título de sección que viaja entre páginas (view-transition-name: projects-title).
const TITLE_SELECTOR =
  '.projects__kicker, .project-detail__section, .home__category[style*="projects-title"]'
// Lo que tarda en llegar a su sitio (igual que ::view-transition-group(projects-title)
// en global.scss): el resto de la página espera a que acabe.
export const TITLE_TRAVEL_MS = 800

function titleRect() {
  return document.querySelector(TITLE_SELECTOR)?.getBoundingClientRect() ?? null
}

const moved = (a, b) => !!a && !!b && (Math.abs(a.left - b.left) > 20 || Math.abs(a.top - b.top) > 20)

export function supportsViewTransitions() {
  return (
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

// `to` y `options` son los de navigate() (también vale navigate(-1)).
export function navigateWithTransition(navigate, to, options) {
  if (!supportsViewTransitions()) {
    navigate(to, options)
    return
  }

  const before = titleRect()

  activeTransition = document.startViewTransition(
    () =>
      new Promise((resolve) => {
        // Si la ruta no llega a cambiar, no se deja la transición colgada.
        const timer = setTimeout(finish, 1000)
        function finish() {
          clearTimeout(timer)
          pendingResolve = null
          // Si el título cambia de sitio, el resto de la página espera a que llegue
          // (el CSS lo lee de html[data-vt="title"]).
          titleShift = moved(before, titleRect())
          if (titleShift) document.documentElement.dataset.vt = 'title'
          resolve()
        }
        pendingResolve = finish
        navigate(to, options)
      }),
  )

  const transition = activeTransition
  transition.finished.finally(() => {
    if (activeTransition === transition) {
      activeTransition = null
      titleShift = false
    }
    delete document.documentElement.dataset.vt
  })
}

// Ejecuta `callback` cuando la página nueva ya puede mostrarse del todo: de inmediato
// salvo en una transición en la que el título viaja, donde espera a que llegue.
export function whenTransitionSettled(callback) {
  const transition = activeTransition
  if (!transition || !titleShift) {
    callback()
    return
  }
  transition.ready.then(
    () => setTimeout(callback, TITLE_TRAVEL_MS),
    () => callback(),
  )
}

// Lo llama Layout cuando la nueva ruta ya está en el DOM: es el momento en que
// el navegador debe capturar el estado final de la transición.
export function notifyRouteCommitted() {
  pendingResolve?.()
}

// Última sección visitada (/web, /ilustracion, /diseno). Al volver a Home, la
// categoría correspondiente recibe el view-transition-name del título para que el
// título de la sección "vuelva" a su sitio con el mismo movimiento.
let rememberedSection = null

export function rememberSection(path) {
  rememberedSection = path
}

export function getRememberedSection() {
  return rememberedSection
}

// Nombre compartido del título de sección (ver styles/_page-title.scss).
export const SECTION_TITLE_NAME = 'projects-title'
