import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../utils/motion.js'
import { getLenis, setLenis } from '../utils/smoothScroll.js'

gsap.registerPlugin(ScrollTrigger)

// ¿Está `node` dentro de una zona con scroll propio (listado de proyectos, galería de la
// ficha, fila de puntos, menú lateral...)? Ahí la rueda y los gestos son del navegador:
// si Lenis los capturara, esas zonas dejarían de desplazarse.
function inOwnScrollArea(node) {
  for (let el = node; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    if (el.hasAttribute?.('data-lenis-prevent')) return true
    const { overflowX, overflowY } = getComputedStyle(el)
    const scrollsY = /auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight + 1
    const scrollsX = /auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth + 1
    if (scrollsY || scrollsX) return true
  }
  return false
}

// Scroll suave con Lenis, movido por el ticker de GSAP para que ScrollTrigger y
// Lenis compartan el mismo reloj. Con prefers-reduced-motion se queda el scroll
// nativo. También devuelve la página arriba al cambiar de ruta.
function useSmoothScroll() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (prefersReducedMotion()) return

    const lenis = new Lenis({
      lerp: 0.1,
      prevent: inOwnScrollArea,
    })
    setLenis(lenis)
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      setLenis(null)
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    getLenis()?.scrollTo(0, { immediate: true })
  }, [pathname])
}

export default useSmoothScroll
