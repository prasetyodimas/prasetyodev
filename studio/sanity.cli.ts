import { defineCliConfig } from "sanity/cli"

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "lxcqbvu9"

export default defineCliConfig({
  api: {
    projectId,
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  ...(projectId === "lxcqbvu9"
    ? {
        deployment: {
          appId: "quet0dqusu20t5mhhkhfwj6k",
        },
      }
    : {}),
})
