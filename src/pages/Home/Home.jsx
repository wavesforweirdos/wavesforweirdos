import { useRef } from 'react'
import TransitionLink from '../../components/TransitionLink/TransitionLink.jsx'
import { SECTION_TITLE_NAME, getRememberedSection } from '../../utils/viewTransition.js'
import profile from '../../data/profile.json'
import './Home.scss'
import usePageMeta from '../../hooks/usePageMeta.js'
import useScrollReveal from '../../hooks/useScrollReveal.js'

function Home() {
  usePageMeta({
    title: 'Home',
    description:
      'Portfolio de Marta Cruz, desarrolladora Full Stack y Frontend en Barcelona. Proyectos web con React, PHP y Laravel.',
  })
  const pageRef = useRef(null)
  useScrollReveal(pageRef, { scroll: false })
  const remembered = getRememberedSection()

  // Solo UNA categoría puede llevar el view-transition-name a la vez (si no, el
  // navegador cancela la transición): la pulsada se lo queda y las demás lo pierden.
  const claimTitleName = (event) => {
    pageRef.current?.querySelectorAll('.home__category').forEach((link) => {
      link.style.viewTransitionName = ''
    })
    event.currentTarget.style.viewTransitionName = SECTION_TITLE_NAME
  }

  return (
    <div className="home" ref={pageRef}>
      <h1 className="home__title" data-reveal>
        {profile.name} — {profile.role}
      </h1>
      <nav className="home__categories" aria-label="Áreas de trabajo">
        <TransitionLink
          to="/web"
          className="home__category"
          data-reveal={remembered === '/web' ? undefined : 'left'}
          onClick={claimTitleName}
          style={remembered === '/web' ? { viewTransitionName: SECTION_TITLE_NAME } : undefined}
        >
          web.
        </TransitionLink>
        <TransitionLink
          to="/ilustracion"
          className="home__category"
          data-reveal={remembered === '/ilustracion' ? undefined : 'left'}
          onClick={claimTitleName}
          style={remembered === '/ilustracion' ? { viewTransitionName: SECTION_TITLE_NAME } : undefined}
        >
          ilustración.
        </TransitionLink>
        <TransitionLink
          to="/diseno"
          className="home__category"
          data-reveal={remembered === '/diseno' ? undefined : 'left'}
          onClick={claimTitleName}
          style={remembered === '/diseno' ? { viewTransitionName: SECTION_TITLE_NAME } : undefined}
        >
          diseño.
        </TransitionLink>
      </nav>
    </div>
  )
}

export default Home
