import type { FastifyPluginAsync } from "fastify"
import { z } from "zod"

const autocompleteSchema = z.object({
  fieldLabel: z.string().min(1),
  fieldName: z.string().optional(),
  formContext: z.string().optional(),
  pageUrl: z.string().url().optional(),
  profileSummary: z.string().optional(),
  typedText: z.string().default("")
})

const cvParseSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  text: z.string().min(1)
})

const resumeGenerationSchema = z.object({
  jobDescription: z.string().min(1),
  profileSummary: z.string().min(1),
  targetRole: z.string().min(1)
})

const productRoutes: FastifyPluginAsync = async (app) => {
  app.post("/v1/autocomplete/suggest", async (request, reply) => {
    const parsed = autocompleteSchema.safeParse(request.body)

    if (!parsed.success) {
      return reply.status(400).send({
        error: "Invalid request body",
        issues: parsed.error.flatten()
      })
    }

    const { fieldLabel, typedText, profileSummary } = parsed.data

    const suggestion =
      typedText.trim().length > 0
        ? `${typedText} based on ${fieldLabel.toLowerCase()}`
        : `Experienced professional with strengths in ${profileSummary ?? "communication, execution, and problem solving"}`

    return {
      source: "mock",
      suggestion,
      alternatives: [
        suggestion,
        "Results-driven professional with a strong record of delivering impact.",
        "Adaptable team player with strong written communication skills."
      ]
    }
  })

  app.post("/v1/cv/parse", async (request, reply) => {
    const parsed = cvParseSchema.safeParse(request.body)

    if (!parsed.success) {
      return reply.status(400).send({
        error: "Invalid request body",
        issues: parsed.error.flatten()
      })
    }

    const { fileName, mimeType, text } = parsed.data

    return {
      source: "mock",
      fileName,
      mimeType,
      extractedCharacters: text.length,
      profile: {
        summary: "Placeholder structured profile extracted from uploaded CV text.",
        skills: ["React", "TypeScript", "Fastify"],
        experienceHighlights: [
          "Add real PDF/DOCX parsing and AI extraction here.",
          "Persist this normalized profile in Postgres or Supabase."
        ]
      }
    }
  })

  app.post("/v1/resume/generate", async (request, reply) => {
    const parsed = resumeGenerationSchema.safeParse(request.body)

    if (!parsed.success) {
      return reply.status(400).send({
        error: "Invalid request body",
        issues: parsed.error.flatten()
      })
    }

    const { jobDescription, profileSummary, targetRole } = parsed.data

    return {
      source: "mock",
      targetRole,
      atsResume: {
        headline: `${targetRole} candidate`,
        summary: `${profileSummary} Tailored against the supplied job description.`,
        skills: ["Communication", "Problem solving", "Delivery"],
        keywordsMatched: jobDescription
          .split(/\s+/)
          .filter((word) => word.length > 6)
          .slice(0, 8)
      }
    }
  })
}

export default productRoutes
