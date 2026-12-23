import React from "react"
import projectImages from "./projectImages"

const optimizedSanityImageUrl = url => {
  const separator = url.includes("?") ? "&" : "?"
  return `${url}${separator}w=1200&fit=max&auto=format`
}

export const getProjectImageElements = project => {
  const remoteImages = (project.imageUrls || []).filter(
    image => image && image.url
  )

  if (remoteImages.length) {
    return remoteImages.map((image, index) => (
      <img
        key={image._key || `${project.slug}-${index}`}
        src={optimizedSanityImageUrl(image.url)}
        alt={image.alt || `${project.title} screenshot ${index + 1}`}
        className="img-fluid project-remote-image"
        loading="lazy"
      />
    ))
  }

  return projectImages[project.slug] || []
}
