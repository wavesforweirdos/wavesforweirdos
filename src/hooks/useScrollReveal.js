import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion, whenIntroDone } from '../utils/motion.js'
import { whenTransitionSettled } from '../utils/viewTransition.js'

gsap.registerPlugin(ScrollTrigger)

// Entrada escalonada: los elementos con `data-reveal` dentro de `scopeRef` parten
// ocultos y desplazados 24px, y suben a su sitio al entrar en pantalla (en grupo,
// con stagger). Con `scroll: false` entran de golpe al empezar, sin esperar al scroll
// (para elementos fijos como el nav). Espera a que termine el preloader y no hace
// nada con prefers-reduced-motion. Solo anima opacidad y transform (sin layout shift).
// Retardo entre elementos: 0,08 s por defecto, o el de `data-reveal-step` (en segundos).
// Cada paso distinto lleva su propia cuenta, así una lista lenta no retrasa al resto de
// la página; y ninguna cascada pasa de MAX_CASCADE para que las listas largas no tarden.
const DEFAULT_STEP = 0.08
const MAX_CASCADE = 3
const LAST_GAP = 0.3 // pausa entre lo último del resto y los elementos data-reveal-last

function useScrollReveal(scopeRef, { scroll = true } = {}) {
  useLayoutEffect(() => {
    const scope = scopeRef.current
    if (!scope || prefersReducedMotion()) return

    const items = scope.querySelectorAll('[data-reveal]')
    if (!items.length) return

    const ctx = gsap.context(() => {
      // data-reveal="left": entran deslizándose desde la izquierda en vez de subir.
      gsap.set(items, {
        autoAlpha: 0,
        x: (_, el) => (el.dataset.reveal === 'left' ? -40 : 0),
        y: (_, el) => (el.dataset.reveal === 'left' ? 0 : 24),
      })
    }, scope)

    const play = (nodes) => {
      const targets = Array.from(nodes) // querySelectorAll devuelve una NodeList
      const counts = {}
      const delays = new Map()
      const last = []
      targets.forEach((el) => {
        if (el.hasAttribute('data-reveal-last')) {
          last.push(el)
          return
        }
        const step = parseFloat(el.dataset.revealStep) || DEFAULT_STEP
        counts[step] = (counts[step] ?? -1) + 1
        delays.set(el, Math.min(counts[step] * step, MAX_CASCADE))
      })
      // data-reveal-last (p. ej. el panel "stack"): entran cuando ya ha entrado el resto de lo
      // que se ve en pantalla (lo que queda fuera de la vista no cuenta), uno tras otro.
      const visibleEnd = Math.max(
        0,
        ...targets.filter((el) => !last.includes(el) && el.getBoundingClientRect().top < window.innerHeight).map((el) => delays.get(el)),
      )
      last.forEach((el, i) => {
        const step = parseFloat(el.dataset.revealStep) || DEFAULT_STEP
        delays.set(el, visibleEnd + LAST_GAP + Math.min(i * step, MAX_CASCADE))
      })
      return gsap.to(targets, {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        delay: (_, el) => delays.get(el),
        overwrite: true,
        clearProps: 'opacity,visibility,transform',
      })
    }

    const start = () =>
      ctx.add(() => {
        if (scroll) {
          ScrollTrigger.batch(items, { start: 'top 92%', once: true, onEnter: play })
        } else {
          play(items)
        }
      })

    // Si la página llega con una View Transition donde viaja el título, la entrada
    // espera a que el título esté en su sitio. El frame de margen deja que Layout
    // avise primero de si el título se mueve.
    let cancelled = false
    let frame
    const cancelIntro = whenIntroDone(() => {
      frame = requestAnimationFrame(() => whenTransitionSettled(() => !cancelled && start()))
    })

    return () => {
      cancelled = true
      cancelIntro()
      cancelAnimationFrame(frame)
      ctx.revert()
    }
  }, [scopeRef, scroll])
}

export default useScrollReveal
