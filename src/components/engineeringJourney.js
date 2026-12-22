import React, { useCallback, useEffect, useRef, useState } from "react"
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

/*
 * Momentum rail interaction adapted from Kokonut UI carousel-cards (MIT).
 * https://kokonutui.com/docs/cards/carousel-cards
 */
const STIFFNESS = 170
const DAMPING = 26
const DECELERATION = 0.997
const DRAG_THRESHOLD = 4

const rubber = (overshoot, size) =>
  Math.sign(overshoot) *
  (1 - 1 / ((Math.abs(overshoot) * 0.55) / size + 1)) *
  size

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const maxScroll = scroller => scroller.scrollWidth - scroller.clientWidth

const snapPoints = (scroller, track) => {
  const max = maxScroll(scroller)
  return Array.from(track.children, child => {
    const center = track.offsetLeft + child.offsetLeft + child.offsetWidth / 2
    return clamp(center - scroller.clientWidth / 2, 0, max)
  })
}

const nearestIndex = (points, position) => {
  let best = 0
  for (let index = 1; index < points.length; index++) {
    if (
      Math.abs(points[index] - position) < Math.abs(points[best] - position)
    ) {
      best = index
    }
  }
  return best
}

const releaseVelocity = (samples, now) => {
  const first = samples[0]
  const last = samples[samples.length - 1] || first
  const elapsed = last.t - first.t
  if (elapsed <= 0 || now - last.t > 60) return 0
  return -(last.x - first.x) / elapsed
}

function useMomentumRail(scrollerRef, trackRef, onIndex) {
  const state = useRef({
    mode: "idle",
    pointerId: -1,
    startX: 0,
    startPos: 0,
    pos: 0,
    vel: 0,
    target: 0,
    samples: [],
    raf: 0,
    last: 0,
    suppressClick: false,
    caught: false,
  })
  const onIndexRef = useRef(onIndex)
  onIndexRef.current = onIndex

  const apply = useCallback(
    position => {
      const scroller = scrollerRef.current
      const track = trackRef.current
      if (!(scroller && track)) return

      const inRange = clamp(position, 0, maxScroll(scroller))
      scroller.scrollLeft = inRange
      const overshoot = position - inRange
      track.style.transform =
        Math.abs(overshoot) > 0.1
          ? `translate3d(${(-rubber(overshoot, scroller.clientWidth)).toFixed(
              2
            )}px,0,0)`
          : ""
    },
    [scrollerRef, trackRef]
  )

  const setFree = useCallback(
    free => {
      const scroller = scrollerRef.current
      if (scroller) scroller.dataset.free = String(free)
    },
    [scrollerRef]
  )

  const step = useCallback(
    now => {
      const current = state.current
      const elapsed = Math.min((now - current.last) / 1000, 1 / 30)
      current.last = now
      const substep = elapsed / 4

      for (let index = 0; index < 4; index++) {
        const acceleration =
          -STIFFNESS * (current.pos - current.target) - DAMPING * current.vel
        current.vel += acceleration * substep
        current.pos += current.vel * substep
      }

      if (
        Math.abs(current.pos - current.target) < 0.5 &&
        Math.abs(current.vel) < 8
      ) {
        current.pos = current.target
        current.vel = 0
        current.mode = "idle"
        apply(current.target)
        setFree(false)
        return
      }

      apply(current.pos)
      current.raf = requestAnimationFrame(step)
    },
    [apply, setFree]
  )

  const springTo = useCallback(
    (target, velocity) => {
      const current = state.current
      const scroller = scrollerRef.current
      if (!scroller) return

      cancelAnimationFrame(current.raf)
      if (current.mode === "idle") current.pos = scroller.scrollLeft
      current.target = target
      current.vel = velocity

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        current.mode = "idle"
        current.pos = target
        apply(target)
        setFree(false)
        return
      }

      current.mode = "spring"
      setFree(true)
      current.last = performance.now()
      current.raf = requestAnimationFrame(step)
    },
    [apply, scrollerRef, setFree, step]
  )

  const goTo = useCallback(
    index => {
      const scroller = scrollerRef.current
      const track = trackRef.current
      if (!(scroller && track)) return

      const current = state.current
      const points = snapPoints(scroller, track)
      const nextIndex = clamp(index, 0, points.length - 1)
      springTo(points[nextIndex], current.mode === "spring" ? current.vel : 0)
    },
    [scrollerRef, springTo, trackRef]
  )

  const currentIndex = useCallback(() => {
    const scroller = scrollerRef.current
    const track = trackRef.current
    if (!(scroller && track)) return 0

    const current = state.current
    const position =
      current.mode === "spring" ? current.target : scroller.scrollLeft
    return nearestIndex(snapPoints(scroller, track), position)
  }, [scrollerRef, trackRef])

  useEffect(() => {
    const scroller = scrollerRef.current
    const track = trackRef.current
    if (!(scroller && track)) return undefined

    const current = state.current
    let scrollRaf = 0

    const onScroll = () => {
      cancelAnimationFrame(scrollRaf)
      scrollRaf = requestAnimationFrame(() => {
        onIndexRef.current(
          nearestIndex(snapPoints(scroller, track), scroller.scrollLeft)
        )
      })
    }

    const suppressNextClick = () => {
      current.suppressClick = true
      setTimeout(() => {
        current.suppressClick = false
      }, 0)
    }

    const onPointerDown = event => {
      if (event.pointerType !== "mouse" || event.button !== 0) return
      if (event.target.closest("button:not([data-rail-link])")) return

      cancelAnimationFrame(current.raf)
      current.caught = current.mode === "spring"
      current.pos = current.caught ? current.pos : scroller.scrollLeft
      current.mode = "pressing"
      current.pointerId = event.pointerId
      current.startX = event.clientX
      current.startPos = current.pos
      current.samples = [{ t: event.timeStamp, x: event.clientX }]
    }

    const settleIncompletePress = () => {
      current.pointerId = -1
      if (current.caught) {
        suppressNextClick()
        const points = snapPoints(scroller, track)
        springTo(points[nearestIndex(points, current.pos)], 0)
        return
      }
      current.mode = "idle"
      setFree(false)
    }

    const onPointerMove = event => {
      if (event.pointerId !== current.pointerId) return

      if (current.mode === "pressing" && (event.buttons & 1) === 0) {
        settleIncompletePress()
        return
      }

      const deltaX = event.clientX - current.startX
      if (current.mode === "pressing" && Math.abs(deltaX) > DRAG_THRESHOLD) {
        current.mode = "dragging"
        scroller.setPointerCapture(event.pointerId)
        scroller.dataset.dragging = "true"
        setFree(true)
      }
      if (current.mode !== "dragging") return

      current.pos = current.startPos - deltaX
      apply(current.pos)
      current.samples.push({ t: event.timeStamp, x: event.clientX })
      while (
        current.samples.length > 2 &&
        event.timeStamp - current.samples[0].t > 100
      ) {
        current.samples.shift()
      }
    }

    const onRelease = event => {
      if (event.pointerId !== current.pointerId) return

      current.pointerId = -1
      if (current.mode !== "dragging") {
        if (current.caught) {
          suppressNextClick()
          const points = snapPoints(scroller, track)
          springTo(points[nearestIndex(points, current.pos)], 0)
          return
        }
        current.mode = "idle"
        setFree(false)
        return
      }

      scroller.dataset.dragging = "false"
      suppressNextClick()
      const velocity = releaseVelocity(current.samples, event.timeStamp)
      const projected =
        current.pos + (velocity * DECELERATION) / (1 - DECELERATION)
      const points = snapPoints(scroller, track)
      springTo(points[nearestIndex(points, projected)], velocity * 1000)
    }

    const onClickCapture = event => {
      if (!current.suppressClick) return
      event.preventDefault()
      event.stopPropagation()
      current.suppressClick = false
    }

    const onNativeInput = () => {
      if (current.mode !== "spring") return
      cancelAnimationFrame(current.raf)
      current.mode = "idle"
      apply(clamp(current.pos, 0, maxScroll(scroller)))
      setFree(false)
    }

    const onKeyDown = event => {
      if (event.target !== scroller) return

      const lastIndex = track.children.length - 1
      const index = nearestIndex(
        snapPoints(scroller, track),
        current.mode === "spring" ? current.target : scroller.scrollLeft
      )
      let next = -1

      switch (event.key) {
        case "ArrowLeft":
          next = index - 1
          break
        case "ArrowRight":
          next = index + 1
          break
        case "Home":
          next = 0
          break
        case "End":
          next = lastIndex
          break
        default:
          return
      }

      event.preventDefault()
      goTo(next)
    }

    scroller.addEventListener("keydown", onKeyDown)
    scroller.addEventListener("scroll", onScroll, { passive: true })
    scroller.addEventListener("pointerdown", onPointerDown)
    scroller.addEventListener("pointermove", onPointerMove)
    scroller.addEventListener("pointerup", onRelease)
    scroller.addEventListener("pointercancel", onRelease)
    scroller.addEventListener("lostpointercapture", onRelease)
    scroller.addEventListener("click", onClickCapture, true)
    scroller.addEventListener("wheel", onNativeInput, { passive: true })
    scroller.addEventListener("touchstart", onNativeInput, { passive: true })

    return () => {
      cancelAnimationFrame(scrollRaf)
      cancelAnimationFrame(current.raf)
      scroller.removeEventListener("keydown", onKeyDown)
      scroller.removeEventListener("scroll", onScroll)
      scroller.removeEventListener("pointerdown", onPointerDown)
      scroller.removeEventListener("pointermove", onPointerMove)
      scroller.removeEventListener("pointerup", onRelease)
      scroller.removeEventListener("pointercancel", onRelease)
      scroller.removeEventListener("lostpointercapture", onRelease)
      scroller.removeEventListener("click", onClickCapture, true)
      scroller.removeEventListener("wheel", onNativeInput)
      scroller.removeEventListener("touchstart", onNativeInput)
    }
  }, [apply, goTo, scrollerRef, setFree, springTo, trackRef])

  return { goTo, currentIndex }
}

const GrimoireSeal = () => (
  <div className="storybook-grimoire-seal" aria-hidden="true">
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
      <circle className="storybook-grimoire-core" cx="80" cy="80" r="7" />
    </svg>
  </div>
)

const CoverCorners = () => (
  <>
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
  </>
)

const EngineeringJourney = () => {
  const scrollerRef = useRef(null)
  const trackRef = useRef(null)
  const [currentPage, setCurrentPage] = useState(0)
  const { goTo, currentIndex } = useMomentumRail(
    scrollerRef,
    trackRef,
    setCurrentPage
  )

  const goPrev = () => goTo(currentIndex() - 1)
  const goNext = () => goTo(currentIndex() + 1)

  return (
    <BlockElement
      className="engineering-journey section-surface px-4 py-5"
      component="div"
    >
      <span className="section-eyebrow">Career</span>
      <h4 className="text-center mt-0 mb-3">Engineering Journey</h4>
      <p className="lead text-center text-body-secondary mb-4">
        My career as a storybook — drag or use the arrows to travel through the
        years.
      </p>

      <div className="journey-rail">
        <div
          className="journey-rail-viewport"
          ref={scrollerRef}
          tabIndex={0}
          aria-label="Engineering journey carousel, use arrow keys to move"
        >
          <ul className="journey-rail-track" ref={trackRef}>
            <li
              className="journey-card journey-card--cover"
              data-active={currentPage === 0}
            >
              <div className="journey-card-surface storybook-cover">
                <div className="storybook-cover-inner">
                  <div className="storybook-cover-frame">
                    <CoverCorners />
                    <span className="storybook-cover-eyebrow">
                      A Career Storybook
                    </span>
                    <GrimoireSeal />
                    <h3 className="storybook-cover-title">
                      Engineering Journey
                    </h3>
                    <span className="storybook-cover-divider" />
                    <p className="storybook-cover-sub">2018 — Present</p>
                  </div>
                  <span className="storybook-cover-hint">Drag to begin →</span>
                </div>
              </div>
            </li>

            {sortedJourneys.map((journey, index) => (
              <li
                className="journey-card journey-card--page"
                data-active={currentPage === index + 1}
                key={`page-${journey.year}`}
              >
                <div className="journey-card-surface journey-page-card">
                  <div className="storybook-page-inner">
                    <span className="storybook-page-chapter">
                      Chapter {index + 1}
                    </span>
                    <span className="storybook-page-year">{journey.year}</span>
                    <h4 className="storybook-page-title">{journey.title}</h4>
                    <p className="storybook-page-desc">{journey.description}</p>
                    <ul className="storybook-page-highlights">
                      {journey.highlights.map((item, itemIndex) => (
                        <li key={`hl-${index}-${itemIndex}`}>{item}</li>
                      ))}
                    </ul>
                    <div className="storybook-page-skills">
                      {journey.skills.map((skill, skillIndex) => (
                        <span
                          className="storybook-page-skill"
                          key={`sk-${index}-${skillIndex}`}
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
              </li>
            ))}

            <li
              className="journey-card journey-card--backcover"
              data-active={currentPage === totalPages - 1}
            >
              <div className="journey-card-surface storybook-backcover">
                <div className="storybook-cover-inner">
                  <div className="storybook-cover-frame">
                    <span className="storybook-cover-eyebrow">
                      The End — For Now
                    </span>
                    <h3 className="storybook-cover-title">The Next Chapter</h3>
                    <span className="storybook-cover-divider" />
                    <p className="storybook-cover-sub">
                      Could be written with your team.
                    </p>
                    <a
                      className="storybook-cover-cta"
                      href="#get-in-touch"
                      data-rail-link=""
                      tabIndex={currentPage === totalPages - 1 ? 0 : -1}
                    >
                      Get in touch →
                    </a>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <div className="journey-rail-controls">
          <button
            type="button"
            className="journey-rail-nav"
            onClick={goPrev}
            disabled={currentPage === 0}
            aria-label="Previous chapter"
          >
            ‹
          </button>
          <span className="journey-rail-progress" aria-live="polite">
            {Math.min(currentPage + 1, totalPages)} / {totalPages}
          </span>
          <button
            type="button"
            className="journey-rail-nav"
            onClick={goNext}
            disabled={currentPage >= totalPages - 1}
            aria-label="Next chapter"
          >
            ›
          </button>
        </div>
      </div>
    </BlockElement>
  )
}

export default EngineeringJourney
