import { useEffect, useRef } from 'react'
import './DotLinkGrid.scss'

function DotLinkGrid({ children, ariaLabel }) {
  const scrollRef = useRef(null)

  // La fila crece en horizontal: con una rueda de ratón (que solo da delta vertical) la
  // rueda desplaza la fila de lado. Solo mientras pueda moverse en esa dirección; en
  // los extremos, o si no desborda, la rueda sigue su curso normal.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const onWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      const max = el.scrollWidth - el.clientWidth
      if (max <= 1) return
      const canMove = event.deltaY > 0 ? el.scrollLeft < max - 1 : el.scrollLeft > 0
      if (!canMove) return
      event.preventDefault()
      el.scrollLeft += event.deltaY
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <nav className="dot-link-grid" aria-label={ariaLabel}>
      <div className="dot-link-grid__scroll" ref={scrollRef}>
        {children}
      </div>
    </nav>
  )
}

export default DotLinkGrid
