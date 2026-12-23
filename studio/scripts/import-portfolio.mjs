import { randomUUID } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import dotenv from "dotenv"
import { createClient } from "@sanity/client"
const studioDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const rootDir = path.dirname(studioDir)
const projects = JSON.parse(
  fs.readFileSync(path.join(rootDir, "src/data/portfolioProjects.json"), "utf8")
)
const certifications = JSON.parse(
  fs.readFileSync(path.join(rootDir, "src/data/certifications.json"), "utf8")
)

dotenv.config({ path: path.join(studioDir, ".env.local") })
dotenv.config({ path: path.join(studioDir, ".env") })

const projectId = process.env.SANITY_PROJECT_ID || "lxcqbvu9"
const dataset = process.env.SANITY_DATASET || "production"
const token = process.env.SANITY_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN

if (!token) {
  console.error(
    "Missing SANITY_WRITE_TOKEN or SANITY_AUTH_TOKEN. Add a write-capable token to studio/.env.local; do not commit it."
  )
  process.exit(1)
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: process.env.SANITY_API_VERSION || "2025-01-01",
  token,
  useCdn: false,
})

const withoutUndefined = value => {
  if (Array.isArray(value)) {
    return value.map(withoutUndefined)
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entry]) => entry !== undefined && entry !== null)
        .map(([key, entry]) => [key, withoutUndefined(entry)])
    )
  }

  return value
}

const uploadProjectImage = async (project, imagePath, index) => {
  const absolutePath = path.resolve(rootDir, "src/data", imagePath)

  if (!fs.existsSync(absolutePath)) {
    console.warn(`Skipping missing image: ${imagePath}`)
    return null
  }

  const asset = await client.assets.upload(
    "image",
    fs.createReadStream(absolutePath),
    { filename: path.basename(absolutePath) }
  )

  return {
    _key: randomUUID(),
    _type: "image",
    asset: {
      _type: "reference",
      _ref: asset._id,
    },
    alt: `${project.title} screenshot ${index + 1}`,
  }
}

const upsertProject = async (project, index) => {
  const existing = await client.fetch(
    `*[_type == "project" && slug.current == $slug][0]{_id, gallery}`,
    { slug: project.slug }
  )

  const gallery =
    existing?.gallery?.length > 0
      ? existing.gallery
      : (
          await Promise.all(
            (project.images || []).map((imagePath, imageIndex) =>
              uploadProjectImage(project, imagePath, imageIndex)
            )
          )
        ).filter(Boolean)

  const document = withoutUndefined({
    _type: "project",
    title: project.title,
    slug: { _type: "slug", current: project.slug },
    tagline: project.tagline,
    summary: project.summary,
    challenge: project.challenge,
    strategy: project.strategy,
    role: project.role,
    period: project.period,
    ctaUrl: project.cta || undefined,
    tags: project.tags,
    techStack: project.techStack,
    achievements: project.achievements,
    responsibilities: project.responsibilities,
    gallery,
    sortOrder: (index + 1) * 10,
  })

  if (existing?._id) {
    await client.patch(existing._id).set(document).commit()
    return "updated"
  }

  await client.create(document)
  return "created"
}

const upsertCertification = async (certification, index) => {
  const document = withoutUndefined({
    _type: "certification",
    title: certification.title,
    issuer: certification.issuer,
    issueDate: certification.issueDate,
    expiryDate: certification.expiryDate,
    summary: certification.summary,
    credentialId: certification.credentialId,
    credentialUrl: certification.credentialUrl,
    skills: certification.skills,
    sortOrder: certification.sortOrder || (index + 1) * 10,
  })

  const existingId = await client.fetch(
    `*[_type == "certification" && title == $title && issuer == $issuer][0]._id`,
    { title: certification.title, issuer: certification.issuer }
  )

  if (existingId) {
    await client.patch(existingId).set(document).commit()
    return "updated"
  }

  await client.create(document)
  return "created"
}

const summarize = results =>
  results.reduce(
    (summary, result) => {
      summary[result] += 1
      return summary
    },
    { created: 0, updated: 0 }
  )

const projectResults = []
for (const [index, project] of projects.entries()) {
  projectResults.push(await upsertProject(project, index))
  console.log(`${projectResults[index]} project: ${project.title}`)
}

const certificationResults = []
for (const [index, certification] of certifications.entries()) {
  certificationResults.push(await upsertCertification(certification, index))
  console.log(
    `${certificationResults[index]} certification: ${certification.title}`
  )
}

console.log("Projects:", summarize(projectResults))
console.log("Certifications:", summarize(certificationResults))
