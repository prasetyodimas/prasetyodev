import React from "react"
import { Link } from "gatsby"
import projectImages from "./projectImages"
import projectsData from "../../data/portfolioProjects"

export const projects = projectsData.map(project => ({
  ...project,
  images: projectImages[project.slug] || [],
}))

const PortfolioProjectGrid = () => {
  return (
    <section className="porto-section" id="projects">
      <header className="porto-section-header">
        <span className="section-eyebrow">Projects</span>
        <h3 className="porto-section-title">Case Studies</h3>
        <p className="porto-section-desc">
          Open any card to read the full challenge, strategy, achievements, and
          technical decisions behind each project.
        </p>
      </header>

      <div className="row row-cols-1 row-cols-md-2 row-cols-sm-2 row-cols-lg-3 g-4 porto-grid">
        {projects.map(project => (
          <div className="col" key={project.slug}>
            <Link
              className="porto-card"
              to={`/portofolio/${project.slug}/`}
              aria-label={`Open ${project.title} case study`}
            >
              <div className="porto-card-image">
                {project.images[0]}
                <div className="porto-card-overlay">
                  <span className="porto-card-view">Open Case Study →</span>
                </div>
              </div>
              <div className="porto-card-body">
                <div className="porto-card-meta">
                  <span className="porto-card-role">{project.role}</span>
                  <span className="porto-card-period">{project.period}</span>
                </div>
                <h3 className="porto-card-title">{project.title}</h3>
                <p className="porto-card-summary">{project.summary}</p>
                <div className="porto-card-tags">
                  {project.tags.map((tag, i) => (
                    <span key={`tag-${i}`} className="porto-card-tag">
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="porto-card-readmore">
                  Read challenge & strategy →
                </span>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}

export default PortfolioProjectGrid
