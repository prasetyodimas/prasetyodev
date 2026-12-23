const { createClient } = require("@sanity/client")
const fallbackProjects = require("../data/portfolioProjects.json")
const fallbackCertifications = require("../data/certifications.json")

const projectId = process.env.SANITY_PROJECT_ID || "lxcqbvu9"
const dataset = process.env.SANITY_DATASET || "production"
const apiVersion = process.env.SANITY_API_VERSION || "2025-01-01"

const projectsQuery = `*[_type == "project" && defined(slug.current)] | order(sortOrder asc, title asc) {
  "sanityId": _id,
  title,
  "slug": slug.current,
  tagline,
  tags,
  role,
  period,
  summary,
  challenge,
  strategy,
  achievements,
  techStack,
  responsibilities,
  "cta": coalesce(ctaUrl, ""),
  sortOrder,
  "imageUrls": gallery[]{
    _key,
    "url": asset->url,
    alt
  }
}`

const certificationsQuery = `*[_type == "certification"] | order(sortOrder asc, issueDate desc) {
  "sanityId": _id,
  title,
  issuer,
  issueDate,
  expiryDate,
  summary,
  credentialId,
  credentialUrl,
  skills,
  sortOrder,
  "imageUrl": logo.asset->url,
  "imageAlt": logo.alt
}`

const normalizeProject = (project, index) => ({
  sanityId: project.sanityId,
  slug: project.slug,
  title: project.title,
  tagline: project.tagline || "",
  tags: project.tags || [],
  role: project.role || "",
  period: project.period || "",
  summary: project.summary || "",
  challenge: project.challenge || "",
  strategy: project.strategy || "",
  achievements: project.achievements || [],
  techStack: project.techStack || [],
  responsibilities: project.responsibilities || [],
  cta: project.cta || "",
  sortOrder: project.sortOrder || (index + 1) * 10,
  imageUrls: (project.imageUrls || []).filter(image => image && image.url),
})

const normalizeCertification = (certification, index) => ({
  sanityId: certification.sanityId,
  title: certification.title,
  issuer: certification.issuer || "",
  issueDate: certification.issueDate || "",
  expiryDate: certification.expiryDate || "",
  summary: certification.summary || "",
  credentialId: certification.credentialId || "",
  credentialUrl: certification.credentialUrl || "",
  skills: certification.skills || [],
  sortOrder: certification.sortOrder || (index + 1) * 10,
  imageUrl: certification.imageUrl || "",
  imageAlt: certification.imageAlt || certification.title,
})

const fallbackContent = () => ({
  projects: fallbackProjects.map(normalizeProject),
  certifications: fallbackCertifications.map(normalizeCertification),
  source: "fallback",
})

const withTimeout = (promise, milliseconds) =>
  Promise.race([
    promise,
    new Promise((resolve, reject) =>
      setTimeout(
        () =>
          reject(new Error(`Sanity request timed out after ${milliseconds}ms`)),
        milliseconds
      )
    ),
  ])

const fetchPortfolioContent = async reporter => {
  const clientConfig = {
    projectId,
    dataset,
    apiVersion,
    useCdn: true,
    perspective: "published",
  }

  if (process.env.SANITY_READ_TOKEN) {
    clientConfig.token = process.env.SANITY_READ_TOKEN
  }

  const client = createClient(clientConfig)

  try {
    const [projects, certifications] = await withTimeout(
      Promise.all([
        client.fetch(projectsQuery),
        client.fetch(certificationsQuery),
      ]),
      8000
    )

    return {
      projects: projects.length
        ? projects.map(normalizeProject)
        : fallbackContent().projects,
      certifications: certifications.length
        ? certifications.map(normalizeCertification)
        : fallbackContent().certifications,
      source: projects.length || certifications.length ? "sanity" : "fallback",
    }
  } catch (error) {
    reporter.warn(
      `Sanity portfolio content unavailable; using bundled fallback data. ${error.message}`
    )
    return fallbackContent()
  }
}

module.exports = {
  fetchPortfolioContent,
}
