import React, { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useStaticQuery, graphql, Link } from "gatsby"
import ThemeToggle from "./themeToggle"
import ResumeModal from "./resumeModal"

const Navbar = props => {
  const [isOpen, setIsOpen] = useState(false)
  const [showResume, setShowResume] = useState(false)
  const togglerRef = useRef(null)

  const data = useStaticQuery(graphql`
    {
      allFile(filter: { name: { eq: "resume" } }) {
        edges {
          node {
            publicURL
            name
          }
        }
      }
    }
  `)

  const closeMenu = useCallback(() => setIsOpen(false), [])
  const resume = data.allFile.edges[0]?.node
  const pathname = props.location?.pathname.replace(/\/+$/, "") || "/"
  const isCertificationsHash =
    pathname === "/portofolio" && props.location?.hash === "#certifications"
  const isPortfolioPath =
    pathname === "/portofolio" || pathname.startsWith("/portofolio/")

  useEffect(() => {
    if (!isOpen) return undefined

    const closeOnEscape = event => {
      if (event.key === "Escape") {
        closeMenu()
        togglerRef.current?.focus()
      }
    }

    document.addEventListener("keydown", closeOnEscape)
    return () => document.removeEventListener("keydown", closeOnEscape)
  }, [isOpen, closeMenu])

  useEffect(() => {
    const desktopMedia = window.matchMedia("(min-width: 992px)")
    const closeOnDesktop = () => {
      if (desktopMedia.matches) closeMenu()
    }

    closeOnDesktop()
    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener("change", closeOnDesktop)
      return () => desktopMedia.removeEventListener("change", closeOnDesktop)
    }

    desktopMedia.addListener(closeOnDesktop)
    return () => desktopMedia.removeListener(closeOnDesktop)
  }, [closeMenu])

  return (
    <nav className="navbar navbar-expand-lg" aria-label="Navbar site">
      {isOpen &&
        createPortal(
          <button
            type="button"
            className="navbar-menu-backdrop"
            aria-label="Close navigation menu"
            tabIndex={-1}
            onClick={closeMenu}
          />,
          document.body
        )}
      <div className="container">
        <a className="navbar-brand" href="/" onClick={closeMenu}>
          {props.title}
        </a>
        <div className="navbar-actions">
          <ThemeToggle />
          <button
            ref={togglerRef}
            className={`navbar-toggler ${isOpen ? "is-open" : ""}`}
            type="button"
            aria-expanded={isOpen}
            aria-controls="site-mobile-menu"
            aria-label={isOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setIsOpen(open => !open)}
          >
            <span className="navbar-toggler-icon" aria-hidden="true">
              <span className="navbar-toggler-icon-line" />
              <span className="navbar-toggler-icon-line" />
              <span className="navbar-toggler-icon-line" />
            </span>
          </button>
        </div>

        <div
          id="site-mobile-menu"
          className={`navbar-collapse justify-content-md-end ${
            isOpen ? "is-open" : ""
          }`}
        >
          <span className="navbar-menu-label">Menu</span>
          <ul className="navbar-nav mb-2 mb-lg-0">
            <li className="nav-item">
              <Link
                className="nav-link"
                activeClassName="active"
                to="/"
                onClick={closeMenu}
              >
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className="nav-link"
                activeClassName="active"
                to="/about"
                onClick={closeMenu}
              >
                About
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${
                  isPortfolioPath && !isCertificationsHash ? "active" : ""
                }`}
                to="/portofolio"
                onClick={closeMenu}
              >
                Portofolio
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${isCertificationsHash ? "active" : ""}`}
                to="/portofolio/#certifications"
                onClick={closeMenu}
              >
                Certifications
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className="nav-link"
                activeClassName="active"
                to="/blog"
                onClick={closeMenu}
              >
                Blog
              </Link>
            </li>
            <li className="nav-item">
              <a
                className="nav-link"
                href="/#github-activity"
                onClick={closeMenu}
              >
                GitHub
              </a>
            </li>
            <li className="nav-item">
              <Link
                className="nav-link"
                activeClassName="active"
                to="/generator"
                onClick={closeMenu}
              >
                Cover Letter
              </Link>
            </li>
            {resume && (
              <li className="nav-item">
                <button
                  type="button"
                  className="nav-link nav-resume cursor-pointer"
                  onClick={() => {
                    closeMenu()
                    setShowResume(true)
                  }}
                >
                  Resume
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>

      {showResume && resume && (
        <ResumeModal
          fileUrl={resume.publicURL}
          fileName="Dimas Prasetyo - Resume.pdf"
          onClose={() => setShowResume(false)}
        />
      )}
    </nav>
  )
}

export default Navbar
