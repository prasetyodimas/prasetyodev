import React, { useEffect, useRef, useState } from "react"
import HTMLFlipBook from "react-pageflip"
import BlockElement from "../components/blockElement"

const journeys = [
  {
    year: "2018",
    title: "Frontend Development",
    description:
      "Started as a frontend developer building responsive web interfaces with Bootstrap, jQuery, and vanilla JavaScript.",
    highlights: [
      "First production web apps",
      "HTML/CSS/JS fundamentals",
      "Responsive design with Bootstrap",
    ],
    skills: ["HTML", "CSS", "JavaScript", "jQuery", "Bootstrap"],
  },
  {
    year: "2020",
    title: "Frontend Architecture",
    description:
      "Focused on scalable frontend architecture, modular styling with SCSS, and Progressive Web Apps (PWA) for e-commerce platforms.",
    highlights: [
      "PWA implementation",
      "Modular SCSS architecture",
      "Webpack & build optimization",
    ],
    skills: ["PWA", "SCSS", "Webpack", "JavaScript", "Service Worker"],
  },
  {
    year: "2021",
    title: "Sungnikah — Product + Full-stack",
    description:
      "Co-founded a digital wedding invitation SaaS and built it end-to-end — from product strategy to frontend, backend, and infrastructure.",
    highlights: [
      "SaaS product ownership",
      "Full-stack development",
      "Infrastructure & deployment",
    ],
    skills: ["React", "Node.js", "Next.js", "SaaS", "Cloud"],
  },
  {
    year: "2023",
    title: "Startup / SaaS Fintech",
    description:
      "Joined Sabi as Senior Frontend Developer then Frontend Lead, building lending-as-a-service (LaaS) and e-invoicing products for MSMEs.",
    highlights: [
      "Led frontend engineering team",
      "CI/CD automation",
      "User engagement +45%",
    ],
    skills: ["React", "TypeScript", "CI/CD", "Fintech", "Leadership"],
  },
  {
    year: "2024",
    title: "Banking / Enterprise",
    description:
      "Worked on enterprise and banking-grade applications, strengthening understanding of security, compliance, and large-scale system design.",
    highlights: [
      "Enterprise architecture",
      "Banking compliance awareness",
      "Large-scale system design",
    ],
    skills: ["React", "TypeScript", "System Design", "Security", "Enterprise"],
  },
  {
    year: "2025",
    title: "System Architecture",
    description:
      "Deepened system architecture skills — designing data flows, service boundaries, and infrastructure for robust product delivery.",
    highlights: [
      "Data flow & API design",
      "Scalable service boundaries",
      "DevOps & infra automation",
    ],
    skills: ["Architecture", "API Design", "DevOps", "Node.js", "Cloud"],
  },
  {
    year: "2026",
    title: "Software Engineer — Full Spectrum",
    description:
      "Today I operate across the full stack: frontend experience, backend services, and infrastructure — shipping reliable systems end-to-end.",
    highlights: [
      "End-to-end system ownership",
      "Frontend-to-infrastructure mindset",
      "Reliable product delivery",
    ],
    skills: [
      "Full-stack",
      "React",
      "Node.js",
      "Express",
      "Vultr",
      "System Architecture",
    ],
  },
]

const sortedJourneys = [...journeys].sort(
  (a, b) => Number(a.year) - Number(b.year)
)

const totalPages = sortedJourneys.length + 2

const EngineeringJourney = () => {
  const bookRef = useRef(null)
  const wrapRef = useRef(null)
  const stageRef = useRef(null)
  const [mounted, setMounted] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)
  const [bookSize, setBookSize] = useState({
    width: 1680,
    height: 620,
    portrait: false,
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!wrapRef.current) return undefined

    const updateSize = () => {
      const wrapWidth = wrapRef.current?.clientWidth || 0
      if (!wrapWidth) return

      // Reserve room for the side nav buttons on wider layouts
      const sideNavSpace = wrapWidth >= 992 ? 116 : 0
      const available = wrapWidth - sideNavSpace

      let next
      if (available >= 760) {
        // Desktop / large tablet — two-page spread
        const width = Math.min(620, Math.floor(available / 2))
        next = { width, height: Math.round(width * 1.4), portrait: false }
      } else {
        // Mobile / small tablet — single portrait page
        const width = Math.max(240, Math.min(available, 340))
        const ratio = width < 300 ? 1.75 : 1.5
        next = { width, height: Math.round(width * ratio), portrait: true }
      }

      setBookSize(prev =>
        prev.width === next.width &&
        prev.height === next.height &&
        prev.portrait === next.portrait
          ? prev
          : next
      )
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(wrapRef.current)
    return () => observer.disconnect()
  }, [mounted])

  useEffect(() => {
    if (!mounted || !stageRef.current) return undefined

    const stage = stageRef.current
    const desktopMedia = window.matchMedia("(min-width: 992px)")
    const finePointerMedia = window.matchMedia("(pointer: fine)")
    const reducedMotionMedia = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    )

    const resetTilt = () => {
      stage.style.setProperty("--book-tilt-x", "0deg")
      stage.style.setProperty("--book-tilt-y", "0deg")
      stage.style.setProperty("--book-lift", "0px")
    }

    const handleMouseMove = event => {
      if (
        !desktopMedia.matches ||
        !finePointerMedia.matches ||
        reducedMotionMedia.matches
      ) {
        return
      }

      const rect = stage.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5

      stage.style.setProperty("--book-tilt-x", `${(-y * 7).toFixed(2)}deg`)
      stage.style.setProperty("--book-tilt-y", `${(x * 9).toFixed(2)}deg`)
      stage.style.setProperty("--book-lift", "-6px")
    }

    stage.addEventListener("mousemove", handleMouseMove)
    stage.addEventListener("mouseleave", resetTilt)
    return () => {
      stage.removeEventListener("mousemove", handleMouseMove)
      stage.removeEventListener("mouseleave", resetTilt)
    }
  }, [mounted])

  const flipPrev = () => bookRef.current?.pageFlip()?.flipPrev()
  const flipNext = () => bookRef.current?.pageFlip()?.flipNext()

  return (
    <BlockElement
      className="engineering-journey section-surface px-4 py-5"
      component="div"
    >
      <span className="section-eyebrow">Career</span>
      <h4 className="text-center mt-0 mb-3">Engineering Journey</h4>
      <p className="lead text-center text-body-secondary mb-4">
        My career as a storybook — flip the pages to travel through the years.
      </p>

      <div className="storybook-wrap" ref={wrapRef}>
        {mounted ? (
          <>
            <button
              type="button"
              className="storybook-nav storybook-nav-prev"
              onClick={flipPrev}
              disabled={currentPage === 0}
              aria-label="Previous page"
            >
              ‹
            </button>
            <div className="storybook-stage" ref={stageRef}>
              <HTMLFlipBook
                key={bookSize.portrait ? "portrait" : "landscape"}
                ref={bookRef}
                width={bookSize.width}
                height={bookSize.height}
                size="stretch"
                minWidth={bookSize.portrait ? 240 : 460}
                maxWidth={bookSize.width}
                minHeight={360}
                maxHeight={bookSize.height}
                showCover
                usePortrait={bookSize.portrait}
                startPage={currentPage}
                mobileScrollSupport={true}
                className={`storybook ${
                  bookSize.portrait
                    ? "storybook--portrait"
                    : "storybook--landscape"
                }`}
                style={{ "--storybook-page-width": `${bookSize.width}px` }}
                onFlip={e => setCurrentPage(e.data)}
              >
                <div className="storybook-page storybook-cover">
                  <div className="storybook-cover-inner">
                    <div className="storybook-cover-frame">
                      <span
                        className="storybook-cover-corner storybook-cover-corner--tl"
                        aria-hidden="true"
                      />
                      <span
                        className="storybook-cover-corner storybook-cover-corner--tr"
                        aria-hidden="true"
                      />
                      <span
                        className="storybook-cover-corner storybook-cover-corner--bl"
                        aria-hidden="true"
                      />
                      <span
                        className="storybook-cover-corner storybook-cover-corner--br"
                        aria-hidden="true"
                      />
                      <span className="storybook-cover-eyebrow">
                        A Career Storybook
                      </span>
                      <div
                        className="storybook-grimoire-seal"
                        aria-hidden="true"
                      >
                        <svg
                          className="storybook-grimoire-svg"
                          viewBox="0 0 160 160"
                          focusable="false"
                        >
                          <circle
                            className="storybook-grimoire-orbit storybook-grimoire-orbit--outer"
                            cx="80"
                            cy="80"
                            r="66"
                          />
                          <circle
                            className="storybook-grimoire-orbit storybook-grimoire-orbit--inner"
                            cx="80"
                            cy="80"
                            r="52"
                          />
                          <path
                            className="storybook-grimoire-star"
                            d="M80 28 L110.6 122 L30.6 64 L129.4 64 L49.4 122 Z"
                          />
                          <g className="storybook-grimoire-clover">
                            {[0, 72, 144, 216, 288].map(angle => (
                              <path
                                key={angle}
                                transform={`rotate(${angle} 80 80)`}
                                d="M80 79 C72 70 64 62 65 50 C66 39 77 38 80 48 C83 38 94 39 95 50 C96 62 88 70 80 79Z"
                              />
                            ))}
                          </g>
                          <circle
                            className="storybook-grimoire-core"
                            cx="80"
                            cy="80"
                            r="7"
                          />
                        </svg>
                      </div>
                      <h3 className="storybook-cover-title">
                        Engineering Journey
                      </h3>
                      <span className="storybook-cover-divider" />
                      <p className="storybook-cover-sub">2018 — Present</p>
                    </div>
                    <span className="storybook-cover-hint">
                      Flip to begin →
                    </span>
                  </div>
                </div>

                {sortedJourneys.map((journey, index) => (
                  <div className="storybook-page" key={`page-${journey.year}`}>
                    <div className="storybook-page-inner">
                      <span className="storybook-page-chapter">
                        Chapter {index + 1}
                      </span>
                      <span className="storybook-page-year">
                        {journey.year}
                      </span>
                      <h4 className="storybook-page-title">{journey.title}</h4>
                      <p className="storybook-page-desc">
                        {journey.description}
                      </p>
                      <ul className="storybook-page-highlights">
                        {journey.highlights.map((item, i) => (
                          <li key={`hl-${index}-${i}`}>{item}</li>
                        ))}
                      </ul>
                      <div className="storybook-page-skills">
                        {journey.skills.map((skill, i) => (
                          <span
                            className="storybook-page-skill"
                            key={`sk-${index}-${i}`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                      <span className="storybook-page-num">
                        {index + 2} / {totalPages}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="storybook-page storybook-backcover">
                  <div className="storybook-cover-inner">
                    <div className="storybook-cover-frame">
                      <span className="storybook-cover-eyebrow">
                        The End — For Now
                      </span>
                      <h3 className="storybook-cover-title">
                        The Next Chapter
                      </h3>
                      <span className="storybook-cover-divider" />
                      <p className="storybook-cover-sub">
                        Could be written with your team.
                      </p>
                      <a className="storybook-cover-cta" href="#get-in-touch">
                        Get in touch →
                      </a>
                    </div>
                  </div>
                </div>
              </HTMLFlipBook>
              <div className="storybook-controls">
                <button
                  type="button"
                  className="storybook-nav"
                  onClick={flipPrev}
                  disabled={currentPage === 0}
                  aria-label="Previous page"
                >
                  ‹
                </button>
                <span className="storybook-progress">
                  {Math.min(currentPage + 1, totalPages)} / {totalPages}
                </span>
                <button
                  type="button"
                  className="storybook-nav"
                  onClick={flipNext}
                  disabled={currentPage >= totalPages - 1}
                  aria-label="Next page"
                >
                  ›
                </button>
              </div>
            </div>
            <button
              type="button"
              className="storybook-nav storybook-nav-next"
              onClick={flipNext}
              disabled={currentPage >= totalPages - 1}
              aria-label="Next page"
            >
              ›
            </button>
          </>
        ) : (
          <div className="storybook-loading">Opening the book…</div>
        )}
      </div>
    </BlockElement>
  )
}

export default EngineeringJourney
