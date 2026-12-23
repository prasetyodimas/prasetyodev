import React, { useEffect, useState } from "react"
import { graphql, Link } from "gatsby"
import PropTypes from "prop-types"
import Layout from "../components/layout"
import Seo from "../components/seo"
import { getProjectImageElements } from "../components/portfolio/projectImageElements"

const projectPath = slug => `/portofolio/${slug}/`

const ProjectDetailTemplate = ({ data, pageContext, location }) => {
  const project = data.portfolioProject
  const { previousProject, nextProject } = pageContext
  const images = getProjectImageElements(project)
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    setActiveImage(0)
  }, [project.slug])

  return (
    <Layout location={location} title={project.title}>
      <article className="project-detail" lang="en">
        <nav className="project-detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/portofolio/">Portfolio</Link>
          <span aria-hidden="true">/</span>
          <span>{project.title}</span>
        </nav>

        <header className="project-detail-hero">
          <div className="project-detail-hero-copy">
            <span className="section-eyebrow">Case Study</span>
            <h1>{project.title}</h1>
            <p className="project-detail-tagline">{project.tagline}</p>
            <p className="project-detail-summary">{project.summary}</p>
            <div
              className="project-detail-tags"
              aria-label="Project categories"
            >
              {project.tags.map((tag, index) => (
                <span key={`${project.slug}-tag-${index}`}>{tag}</span>
              ))}
            </div>
          </div>

          <dl className="project-detail-facts" aria-label="Project facts">
            <div>
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Timeline</dt>
              <dd>{project.period}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>{project.tags[0]}</dd>
            </div>
          </dl>
        </header>

        {images.length > 0 && (
          <section
            className="project-detail-gallery"
            aria-label={`${project.title} gallery`}
          >
            <div className="project-detail-gallery-main">
              {images[activeImage]}
            </div>
            {images.length > 1 && (
              <div className="project-detail-gallery-controls">
                {images.map((image, index) => (
                  <button
                    key={`${project.slug}-gallery-${index}`}
                    type="button"
                    className={index === activeImage ? "active" : ""}
                    onClick={() => setActiveImage(index)}
                    aria-label={`Show project image ${index + 1}`}
                    aria-current={index === activeImage}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="project-detail-layout">
          <div className="project-detail-story">
            <section className="project-detail-section project-detail-challenge">
              <span className="project-detail-step">01</span>
              <div>
                <h2>The Challenge</h2>
                <p>{project.challenge}</p>
              </div>
            </section>

            <section className="project-detail-section project-detail-strategy">
              <span className="project-detail-step">02</span>
              <div>
                <h2>The Strategy</h2>
                <p>{project.strategy}</p>
              </div>
            </section>

            <section className="project-detail-section">
              <span className="project-detail-step">03</span>
              <div>
                <h2>Key Achievements</h2>
                <ul className="project-detail-achievement-list">
                  {project.achievements.map((achievement, index) => (
                    <li key={`${project.slug}-achievement-${index}`}>
                      {achievement}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="project-detail-section">
              <span className="project-detail-step">04</span>
              <div>
                <h2>What I Owned</h2>
                <ul className="project-detail-responsibility-list">
                  {project.responsibilities.map((responsibility, index) => (
                    <li key={`${project.slug}-responsibility-${index}`}>
                      {responsibility}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          <aside className="project-detail-sidebar">
            <div className="project-detail-sidebar-card">
              <h2>Tech Stack</h2>
              <div className="project-detail-stack">
                {project.techStack.map((tech, index) => (
                  <span key={`${project.slug}-tech-${index}`}>{tech}</span>
                ))}
              </div>
            </div>

            <div className="project-detail-sidebar-card project-detail-actions">
              <h2>Explore</h2>
              {project.cta ? (
                <a
                  href={project.cta}
                  target="_blank"
                  rel="noreferrer"
                  className="project-detail-primary-action"
                >
                  Visit Live Project →
                </a>
              ) : (
                <p>
                  This case study is documented from a private or legacy
                  production system.
                </p>
              )}
              <Link
                to="/portofolio/"
                className="project-detail-secondary-action"
              >
                Back to All Projects
              </Link>
            </div>
          </aside>
        </div>

        <nav
          className="project-detail-pagination"
          aria-label="More case studies"
        >
          {previousProject ? (
            <Link to={projectPath(previousProject.slug)}>
              <span>← Previous</span>
              <strong>{previousProject.title}</strong>
            </Link>
          ) : (
            <span />
          )}
          {nextProject ? (
            <Link to={projectPath(nextProject.slug)}>
              <span>Next →</span>
              <strong>{nextProject.title}</strong>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </Layout>
  )
}

ProjectDetailTemplate.propTypes = {
  data: PropTypes.shape({
    portfolioProject: PropTypes.object.isRequired,
  }).isRequired,
  pageContext: PropTypes.shape({
    previousProject: PropTypes.object,
    nextProject: PropTypes.object,
  }).isRequired,
  location: PropTypes.object.isRequired,
}

export const query = graphql`
  query ProjectDetailQuery($slug: String!) {
    portfolioProject(slug: { eq: $slug }) {
      slug
      title
      tagline
      tags
      role
      period
      summary
      challenge
      strategy
      achievements
      techStack
      responsibilities
      cta
      imageUrls {
        _key
        url
        alt
      }
    }
  }
`

export const Head = ({ data }) => {
  const project = data.portfolioProject

  return (
    <Seo
      title={`${project.title} Case Study`}
      description={`${project.summary} Challenge: ${project.challenge}`}
      pathname={projectPath(project.slug)}
      type="article"
    />
  )
}

Head.propTypes = {
  data: PropTypes.shape({
    portfolioProject: PropTypes.object.isRequired,
  }).isRequired,
}

export default ProjectDetailTemplate
