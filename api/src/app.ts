import cors from "@fastify/cors"
import multipart from "@fastify/multipart"
import Fastify from "fastify"

import healthRoute from "./routes/health.js"
import productRoutes from "./routes/product.js"

export const buildApp = () => {
  const app = Fastify({
    logger: true
  })

  app.register(cors, {
    origin: true
  })

  app.register(multipart)
  app.register(healthRoute)
  app.register(productRoutes)

  return app
}
