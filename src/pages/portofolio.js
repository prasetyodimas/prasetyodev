import React from "react"
import PropTypes from "prop-types"
import { graphql } from "gatsby"
import Seo from "../components/seo"
import Layout from "../components/layout"
import PortfolioIntro from "../components/portfolio/portfolioIntro"
import PortfolioSectionNav from "../components/portfolio/portfolioSectionNav"
import PortfolioProjectGrid from "../components/portfolio/portfolioProjectGrid"
import PortfolioCertifications from "../components/portfolio/portfolioCertifications"
import PortfolioSkills from "../components/portfolio/portfolioSkills"
import PortfolioExperience from "../components/portfolio/portfolioExperience"
import skillGroups from "../data/skillGroups"
import experience from "../data/experience"

const Portofolio = ({ data, location }) => {
  const projects = data.allPortfolioProject.nodes
  const certifications = data.allPortfolioCertification.nodes
  const sections = [
    { id: "projects", label: "Projects", count: projects.length },
    {
      id: "certifications",
      label: "Certifications",
      count: certifications.length,
    },
    {
      id: "skills",
      label: "Skills",
      count: skillGroups.reduce(
        (total, group) => total + group.skills.length,
        0
      ),
    },
    {
      id: "experience",
      label: "Experience",
      count: experience.filter(item => item.type === "work").length,
    },
  ]

  return (
    <Layout location={location} title={"Portofolio"}>
      <PortfolioIntro />
      <PortfolioSectionNav sections={sections} />
      <PortfolioProjectGrid projects={projects} />
      <PortfolioCertifications certifications={certifications} />
      <PortfolioSkills />
      <PortfolioExperience />
    </Layout>
  )
}

Portofolio.propTypes = {
  data: PropTypes.object.isRequired,
  location: PropTypes.object,
}

export const query = graphql`
  query PortfolioPageQuery {
    allPortfolioProject(sort: { sortOrder: ASC }) {
      nodes {
        slug
        title
        tagline
        tags
        role
        period
        summary
        imageUrls {
          _key
          url
          alt
        }
      }
    }
    allPortfolioCertification(sort: { sortOrder: ASC }) {
      nodes {
        title
        issuer
        issueDate
        expiryDate
        summary
        credentialId
        credentialUrl
        skills
        imageUrl
        imageAlt
      }
    }
  }
`

export const Head = () => (
  <Seo
    title="Portofolio"
    description="Portofolio proyek Dimas Prasetyo (Prasetyodimas) – aplikasi web, frontend, dan fullstack yang pernah dibangun."
    pathname="/portofolio/"
  />
)

export default Portofolio
