import { defineConfig, loadEnv, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

/**
 * Runs the real serverless handlers in /api during `npm run dev`, so the chat,
 * contact form and GitHub stats work without the Vercel CLI. Handlers are loaded through Vite's SSR
 * loader, so edits to api/*.ts apply on the next request.
 */
const createApiDevPlugin = (env: Record<string, string>): Plugin => ({
  name: "api-dev",
  configureServer(server) {
    // Handlers read process.env, like on Vercel.
    for (const [key, value] of Object.entries(env)) {
      if (process.env[key] === undefined) process.env[key] = value;
    }

    // api/chat.ts — Web API style: export async function POST(req: Request): Response
    server.middlewares.use("/api/chat", async (req, res) => {
      if (req.method !== "POST") {
        res.statusCode = 405;
        res.end();
        return;
      }
      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const mod = await server.ssrLoadModule("/api/chat.ts");
        const response: Response = await mod.POST(
          new Request("http://localhost/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: Buffer.concat(chunks),
          })
        );
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        if (response.body) {
          const reader = response.body.getReader();
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            res.write(value);
          }
        }
        res.end();
      } catch (error) {
        server.config.logger.error(`[api-dev] /api/chat failed: ${error}`);
        if (!res.headersSent) res.statusCode = 500;
        res.end();
      }
    });

    // Vercel Node style handlers: (req, res) with res.status().json() and a parsed req.body
    const nodeHandler = (route: string, file: string) =>
      server.middlewares.use(route, async (req, res) => {
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const raw = Buffer.concat(chunks).toString();
          let body: unknown = raw || undefined;
          try {
            body = raw ? JSON.parse(raw) : undefined;
          } catch {
            // leave as string, like Vercel does for non-JSON bodies
          }
          Object.assign(req, { body });
          const mod = await server.ssrLoadModule(file);
          const vercelRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return vercelRes;
            },
            json(body: unknown) {
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(body));
              return vercelRes;
            },
            send(body: string) {
              res.end(body);
              return vercelRes;
            },
          });
          await mod.default(req, vercelRes);
        } catch (error) {
          server.config.logger.error(`[api-dev] ${route} failed: ${error}`);
          res.statusCode = 500;
          res.end();
        }
      });

    nodeHandler("/api/github-stats", "/api/github-stats.ts");
    nodeHandler("/api/contact", "/api/contact.ts");
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    createApiDevPlugin(env),
  ],
  build: {
    rollupOptions: {
      output: {
        // Rarely-changing framework code in its own chunk so it stays cached across deploys.
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  };
});
