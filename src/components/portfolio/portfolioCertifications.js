import React from "react"
import PropTypes from "prop-types"

const formatMonthYear = value => {
  if (!value) return null

  const [year, month] = value.split("-").map(Number)
  if (!year || !month) return value

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1)))
}

const issuerInitials = issuer =>
  issuer
    .split(/\s+/)
    .map(word => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

const PortfolioCertifications = ({ certifications }) => {
  return (
    <section className="porto-section porto-certifications" id="certifications">
      <header className="porto-section-header">
        <span className="section-eyebrow">Certifications</span>
        <h3 className="porto-section-title">Credentials & Learning</h3>
        <p className="porto-section-desc">
          Certifications that validate the technologies and engineering
          practices behind the portfolio.
        </p>
      </header>

      <div className="row row-cols-1 row-cols-md-2 g-4">
        {certifications.map(certification => {
          const issueDate = formatMonthYear(certification.issueDate)
          const expiryDate = formatMonthYear(certification.expiryDate)
          const period = issueDate
            ? `${issueDate} – ${expiryDate || "No expiry"}`
            : null

          return (
            <div
              className="col"
              key={`${certification.issuer}-${certification.title}`}
            >
              <article className="certification-card">
                <div className="certification-card-badge">
                  {certification.imageUrl ? (
                    <img
                      src={certification.imageUrl}
                      alt={certification.imageAlt || certification.title}
                      loading="lazy"
                    />
                  ) : (
                    <span>{issuerInitials(certification.issuer)}</span>
                  )}
                </div>
                <div className="certification-card-content">
                  <div className="certification-card-meta">
                    <span>{certification.issuer}</span>
                    {period && <span>{period}</span>}
                  </div>
                  <h3>{certification.title}</h3>
                  {certification.summary && <p>{certification.summary}</p>}
                  {!!certification.skills?.length && (
                    <div className="certification-card-skills">
                      {certification.skills.map(skill => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>
                  )}
                  {certification.credentialUrl && (
                    <a
                      href={certification.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="certification-card-link"
                    >
                      View Credential →
                    </a>
                  )}
                </div>
              </article>
            </div>
          )
        })}
      </div>
    </section>
  )
}

PortfolioCertifications.propTypes = {
  certifications: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      issuer: PropTypes.string.isRequired,
      issueDate: PropTypes.string,
      expiryDate: PropTypes.string,
      summary: PropTypes.string,
      credentialUrl: PropTypes.string,
      skills: PropTypes.arrayOf(PropTypes.string),
      imageUrl: PropTypes.string,
      imageAlt: PropTypes.string,
    })
  ).isRequired,
}

export default PortfolioCertifications
