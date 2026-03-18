import "dotenv/config"

const toNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export const env = {
  host: process.env.HOST ?? "0.0.0.0",
  openAiApiKey: process.env.OPENAI_API_KEY ?? "",
  port: toNumber(process.env.PORT, 3001),
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? "",
  supabaseUrl: process.env.SUPABASE_URL ?? ""
}
