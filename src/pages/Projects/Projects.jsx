import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import TransitionLink from '../../components/TransitionLink/TransitionLink.jsx'
import { sections } from '../../data/sections.js'
import BackButton from '../../components/BackButton/BackButton.jsx'
import DotLink from '../../components/DotLink/DotLink.jsx'
import DotLinkGrid from '../../components/DotLinkGrid/DotLinkGrid.jsx'
import './Projects.scss'
import usePageMeta from '../../hooks/usePageMeta.js'
import useScrollReveal from '../../hooks/useScrollReveal.js'
import { rememberSection } from '../../utils/viewTransition.js'

function yearValue(year) {
  return typeof year === 'string' ? parseInt(year, 10) : year
}

// Posición del scroll interno del listado por sección y filtro: al volver desde una ficha
// el listado se monta de nuevo y, sin esto, empezaría otra vez arriba.
const listScroll = new Map()

function Projects({ section = 'web' }) {
  const { path, label, items, groups, metaTitle, metaDescription } = sections[section]
  usePageMeta({ title: metaTitle, description: metaDescription })
  const [hoveredSlug, setHoveredSlug] = useState(null)
  const pageRef = useRef(null)
  useEffect(() => rememberSection(path), [path])
  // La lista tiene su propio scroll interno en escritorio: la entrada no depende del scroll de la página.
  useScrollReveal(pageRef, { scroll: false })
  const [searchParams, setSearchParams] = useSearchParams()
  // Filtro por grupo (?grupo=produccion); sin grupo válido se ven todos.
  const group = groups?.some((g) => g.key === searchParams.get('grupo')) ? searchParams.get('grupo') : null

  const sorted = useMemo(
    () =>
      items
        .filter((p) => !group || p.group === group)
        .sort((a, b) => yearValue(b.year) - yearValue(a.year)),
    [items, group],
  )

  const listRef = useRef(null)
  const scrollKey = `${section}|${group ?? ''}`

  // Restaura la posición antes de pintar para que el listado no se vea saltar.
  useLayoutEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = listScroll.get(scrollKey) ?? 0
  }, [scrollKey])

  const hovered = sorted.find((p) => p.slug === hoveredSlug) ?? sorted[0]

  return (
    <div className="projects" ref={pageRef}>
      <div className="projects__heading">
        <BackButton />
        <h1 className="projects__kicker">{label}</h1>
      </div>

      {groups && (
        <nav className="projects__filter" data-reveal aria-label="Filtrar proyectos">
          {[{ key: null, label: 'todos' }, ...groups].map((g) => (
            <button
              key={g.key ?? 'todos'}
              type="button"
              className={g.key === group ? 'is-active' : ''}
              aria-pressed={g.key === group}
              onClick={() => setSearchParams(g.key ? { grupo: g.key } : {}, { replace: true })}
            >
              {g.label}
            </button>
          ))}
        </nav>
      )}

      <div className="projects__list-wrap">
        <ul
          className="projects__list"
          ref={listRef}
          onScroll={(e) => listScroll.set(scrollKey, e.currentTarget.scrollTop)}
        >
          {sorted.map((project) => (
            <li
              key={project.slug}
              className="projects__item"
              data-reveal="left"
              data-reveal-step="0.16"
              onMouseEnter={() => setHoveredSlug(project.slug)}
              onFocus={() => setHoveredSlug(project.slug)}
            >
              <TransitionLink to={`${path}/${project.slug}`}>
                <span className="projects__title" data-text={project.title}>{project.title}</span>
                <span className="projects__year">/ {project.year}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>

      <DotLinkGrid ariaLabel="Otras áreas de trabajo">
        {Object.entries(sections)
          .filter(([key]) => key !== section)
          .map(([key, other]) => (
            <DotLink key={key} to={other.path}>
              {other.areaLabel}
            </DotLink>
          ))}
      </DotLinkGrid>

      {hovered && (
        <aside className="projects__stack">
          <h2 data-reveal data-reveal-last>stack</h2>
          <ul>
            {hovered.stack.map((tech) => (
              <li key={tech} data-reveal data-reveal-last data-reveal-step="0.1">
                {tech}
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  )
}

export default Projects
