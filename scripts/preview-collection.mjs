// Owner preview of the production build, without account or billing access.
import { preview } from "vite"
await preview({
  configFile: false,
  preview: {
    port: 3000,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: process.env.CODEX_PREVIEW_HOST
      ? [process.env.CODEX_PREVIEW_HOST]
      : [],
  },
  plugins: [
    {
      name: "collection-preview",
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === "/api/me") {
            res.writeHead(200, { "Content-Type": "application/json" })
            return res.end(
              JSON.stringify({
                signedIn: false,
                loginEnabled: false,
                enabled: false,
                price: "$99",
                india: false,
                pro: false,
                hasToken: false,
              }),
            )
          }
          if (req.url?.startsWith("/api/")) {
            res.writeHead(404)
            return res.end()
          }
          next()
        })
      },
    },
  ],
})
