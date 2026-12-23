/**
 * Implement Gatsby's Node APIs in this file.
 *
 * See: https://www.gatsbyjs.com/docs/reference/config-files/gatsby-node/
 */

const fs = require(`fs`)
const path = require(`path`)
const { createFilePath } = require(`gatsby-source-filesystem`)

// Define the template for blog post
const blogPost = path.resolve(`./src/templates/blog-post.js`)
const projectDetail = path.resolve(`./src/templates/project-detail.js`)
const { fetchPortfolioContent } = require(`./src/utils/sanityPortfolio`)

/**
 * @type {import('gatsby').GatsbyNode['sourceNodes']}
 */
exports.sourceNodes = async ({
  actions,
  createNodeId,
  createContentDigest,
  reporter,
}) => {
  const { createNode } = actions
  const { projects, certifications, source } = await fetchPortfolioContent(
    reporter
  )

  projects.forEach(project => {
    createNode({
      ...project,
      id: createNodeId(`portfolio-project-${project.slug}`),
      parent: null,
      children: [],
      internal: {
        type: `PortfolioProject`,
        contentDigest: createContentDigest(project),
      },
    })
  })

  certifications.forEach(certification => {
    createNode({
      ...certification,
      id: createNodeId(
        `portfolio-certification-${
          certification.sanityId ||
          `${certification.issuer}-${certification.title}`
        }`
      ),
      parent: null,
      children: [],
      internal: {
        type: `PortfolioCertification`,
        contentDigest: createContentDigest(certification),
      },
    })
  })

  reporter.info(
    `Loaded ${projects.length} portfolio projects and ${certifications.length} certifications from ${source}`
  )
}

/**
 * @type {import('gatsby').GatsbyNode['createPages']}
 */
exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions

  // Get all markdown blog posts sorted by date
  const result = await graphql(`
    {
      allMarkdownRemark(
        sort: { frontmatter: { date: ASC } }
        filter: { frontmatter: { status: { ne: "upcoming" } } }
        limit: 1000
      ) {
        nodes {
          id
          fields {
            slug
          }
        }
      }
    }
  `)

  if (result.errors) {
    reporter.panicOnBuild(
      `There was an error loading your blog posts`,
      result.errors
    )
    return
  }

  const posts = result.data.allMarkdownRemark.nodes

  // Create blog posts pages
  // But only if there's at least one markdown file found at "content/blog" (defined in gatsby-config.js)
  // `context` is available in the template as a prop and as a variable in GraphQL

  if (posts.length > 0) {
    posts.forEach((post, index) => {
      const previousPostId = index === 0 ? null : posts[index - 1].id
      const nextPostId = index === posts.length - 1 ? null : posts[index + 1].id

      createPage({
        path: post.fields.slug,
        component: blogPost,
        context: {
          id: post.id,
          previousPostId,
          nextPostId,
        },
      })
    })
  }

  const projectResult = await graphql(`
    {
      allPortfolioProject(sort: { sortOrder: ASC }) {
        nodes {
          slug
          title
        }
      }
    }
  `)

  if (projectResult.errors) {
    reporter.panicOnBuild(
      `There was an error loading portfolio projects`,
      projectResult.errors
    )
    return
  }

  const portfolioProjects = projectResult.data.allPortfolioProject.nodes

  portfolioProjects.forEach((project, index) => {
    const previousProject = index === 0 ? null : portfolioProjects[index - 1]
    const nextProject =
      index === portfolioProjects.length - 1
        ? null
        : portfolioProjects[index + 1]

    createPage({
      path: `/portofolio/${project.slug}/`,
      component: projectDetail,
      context: {
        slug: project.slug,
        previousProject: previousProject && {
          slug: previousProject.slug,
          title: previousProject.title,
        },
        nextProject: nextProject && {
          slug: nextProject.slug,
          title: nextProject.title,
        },
      },
    })
  })
}

/**
 * @type {import('gatsby').GatsbyNode['onCreateNode']}
 */
exports.onCreateNode = ({ node, actions, getNode }) => {
  const { createNodeField } = actions

  if (node.internal.type === `MarkdownRemark`) {
    const value = createFilePath({ node, getNode })

    createNodeField({
      name: `slug`,
      node,
      value,
    })
  }
}

/**
 * @type {import('gatsby').GatsbyNode['createSchemaCustomization']}
 */
exports.createSchemaCustomization = ({ actions }) => {
  const { createTypes } = actions

  // Explicitly define the siteMetadata {} object
  // This way those will always be defined even if removed from gatsby-config.js

  // Also explicitly define the Markdown frontmatter
  // This way the "MarkdownRemark" queries will return `null` even when no
  // blog posts are stored inside "content/blog" instead of returning an error
  createTypes(`
    type SiteSiteMetadata {
      author: Author
      siteUrl: String
      social: Social
      seo: Seo
      title: String
      keywords: String
      description: String
    }

    type Author {
      name: String
      summary: String
    }

    type Social {
      facebook: String
      linkedin: String
    }

    type MarkdownRemark implements Node {
      frontmatter: Frontmatter
      fields: Fields
    }

    type Frontmatter {
      title: String
      description: String
      date: Date @dateformat
    }

    type Fields {
      slug: String
    }

    type Seo {
      slug: String
      description: String
      robots: String
      keywords: String
      index: ID
      canonical: String
    }

    type PortfolioProject implements Node {
      slug: String
      title: String
      tagline: String
      tags: [String]
      role: String
      period: String
      summary: String
      challenge: String
      strategy: String
      achievements: [String]
      techStack: [String]
      responsibilities: [String]
      cta: String
      sortOrder: Int
      imageUrls: [PortfolioProjectImage]
    }

    type PortfolioProjectImage {
      _key: String
      url: String
      alt: String
    }

    type PortfolioCertification implements Node {
      sanityId: String
      title: String
      issuer: String
      issueDate: String
      expiryDate: String
      summary: String
      credentialId: String
      credentialUrl: String
      skills: [String]
      sortOrder: Int
      imageUrl: String
      imageAlt: String
    }
  `)
}

exports.onCreatePage = async ({ page, actions }) => {
  const { createPage } = actions
  if (page.path.match(/^\/?404\/?$/)) {
    page.matchPath = "/*"
    createPage(page)
  }
}

exports.onPostBuild = () => {
  const pageDataRoot = path.join(process.cwd(), `public`, `page-data`)

  if (!fs.existsSync(pageDataRoot)) return

  const ignoredPages = new Set([
    `404`,
    `404.html`,
    `offline-plugin-app-shell-fallback`,
  ])
  const pages = []

  const collectPages = directory => {
    fs.readdirSync(directory, { withFileTypes: true }).forEach(entry => {
      if (!entry.isDirectory()) return

      const fullPath = path.join(directory, entry.name)

      if (fs.existsSync(path.join(fullPath, `page-data.json`))) {
        const pagePath = path
          .relative(pageDataRoot, fullPath)
          .split(path.sep)
          .join(`/`)

        if (!ignoredPages.has(pagePath)) {
          pages.push(pagePath === `index` ? `/` : `/${pagePath}/`)
        }
      }

      collectPages(fullPath)
    })
  }

  collectPages(pageDataRoot)

  const resources = new Set()
  const webpackStatsPath = path.join(
    process.cwd(),
    `public`,
    `webpack.stats.json`
  )

  if (fs.existsSync(webpackStatsPath)) {
    const webpackStats = JSON.parse(fs.readFileSync(webpackStatsPath, `utf8`))

    Object.values(webpackStats.assetsByChunkName || {}).forEach(assetNames => {
      const assetList = Array.isArray(assetNames) ? assetNames : [assetNames]

      assetList.forEach(fileName => {
        if (/\.(js|css)$/.test(fileName)) resources.add(`/${fileName}`)
      })
    })
  }

  fs.writeFileSync(
    path.join(process.cwd(), `public`, `offline-pages.json`),
    JSON.stringify(
      {
        pages: pages.sort(),
        resources: Array.from(resources).sort(),
      },
      null,
      2
    )
  )
}

exports.onCreateWebpackConfig = ({ actions }) => {
  actions.setWebpackConfig({
    resolve: {
      fallback: {
        fs: false,
      },
    },
  })
}
