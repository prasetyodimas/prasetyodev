import { defineArrayMember, defineField, defineType } from "sanity"
import { CaseIcon } from "@sanity/icons/Case"

export const project = defineType({
  name: "project",
  type: "document",
  icon: CaseIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: rule => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
        slugify: input =>
          input
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 96),
      },
      validation: rule =>
        rule.required().custom(slug => {
          const value = slug?.current
          return typeof value === "string" &&
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
            ? true
            : "Use lowercase letters, numbers, and hyphens only"
        }),
    }),
    defineField({
      name: "tagline",
      type: "string",
      validation: rule => rule.required(),
    }),
    defineField({
      name: "summary",
      type: "text",
      rows: 3,
      validation: rule => rule.required(),
    }),
    defineField({
      name: "challenge",
      type: "text",
      rows: 5,
      validation: rule => rule.required(),
    }),
    defineField({
      name: "strategy",
      type: "text",
      rows: 5,
      validation: rule => rule.required(),
    }),
    defineField({
      name: "role",
      type: "string",
      validation: rule => rule.required(),
    }),
    defineField({
      name: "period",
      type: "string",
      description: "Display period such as Jan 2023 – Dec 2023.",
      validation: rule => rule.required(),
    }),
    defineField({
      name: "ctaUrl",
      title: "Live project URL",
      type: "url",
    }),
    defineField({
      name: "tags",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "techStack",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "achievements",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "responsibilities",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "gallery",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              type: "string",
              validation: rule => rule.required(),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "sortOrder",
      type: "number",
      initialValue: 100,
    }),
  ],
  orderings: [
    {
      title: "Manual order",
      name: "sortOrderAsc",
      by: [
        { field: "sortOrder", direction: "asc" },
        { field: "title", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "tagline",
      media: "gallery.0",
    },
  },
})
