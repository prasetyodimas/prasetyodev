import React, { useState } from "react"
import { useStaticQuery, graphql, Link } from "gatsby"
import ThemeToggle from "./themeToggle"
import ResumeModal from "./resumeModal"

const Navbar = props => {
  const [isOpen, setIsOpen] = useState(false)
  const [showResume, setShowResume] = useState(false)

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

  const closeMenu = () => setIsOpen(false)
  const resume = data.allFile.edges[0]?.node

  return (
    <nav className="navbar navbar-expand-lg" aria-label="Navbar site">
      <div className="container">
        <a className="navbar-brand" href="/" onClick={closeMenu}>
          {props.title}
        </a>
        <button
          className={`navbar-toggler ${isOpen ? "" : "collapsed"}`}
          type="button"
          aria-expanded={isOpen}
          aria-label="Toggle navigation"
          onClick={() => setIsOpen(open => !open)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div
          className={`navbar-collapse justify-content-md-end ${
            isOpen ? "is-open" : ""
          }`}
        >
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
                className="nav-link"
                activeClassName="active"
                to="/portofolio"
                onClick={closeMenu}
              >
                Portofolio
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

        <ThemeToggle />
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
