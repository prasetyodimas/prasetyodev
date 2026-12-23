import { defineArrayMember, defineField, defineType } from "sanity"
import { CheckmarkCircleIcon } from "@sanity/icons/CheckmarkCircle"

export const certification = defineType({
  name: "certification",
  type: "document",
  icon: CheckmarkCircleIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: rule => rule.required(),
    }),
    defineField({
      name: "issuer",
      type: "string",
      validation: rule => rule.required(),
    }),
    defineField({
      name: "issueDate",
      type: "date",
    }),
    defineField({
      name: "expiryDate",
      type: "date",
    }),
    defineField({
      name: "summary",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "credentialId",
      type: "string",
    }),
    defineField({
      name: "credentialUrl",
      type: "url",
    }),
    defineField({
      name: "skills",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "logo",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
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
        { field: "issueDate", direction: "desc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "issuer",
      media: "logo",
    },
  },
})
