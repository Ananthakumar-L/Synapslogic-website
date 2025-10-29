import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import fs from "fs";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  define: {
    // Expose environment variables to the client
    'import.meta.env.VITE_API_URL': JSON.stringify(
      mode === 'production' 
        ? 'https://your-production-domain.com/api' // Update with your production URL
        : 'http://localhost:3001/api'
    ),
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
    {
      name: "dev-application-store",
      configureServer(server) {
        server.middlewares.use("/__dev/save-application", (req, res, next) => {
          if (req.method !== "POST") return next();
          let body = "";
          req.on("data", (chunk) => (body += chunk));
          req.on("end", () => {
            try {
              const data = JSON.parse(body || "{}");
              const filePath = path.resolve(__dirname, "application", "applications.json");
              let existing: unknown = [];
              try {
                const text = fs.readFileSync(filePath, "utf8");
                existing = JSON.parse(text || "[]");
              } catch {
                existing = [];
              }
              const arr = Array.isArray(existing) ? existing : [];
              arr.unshift(data);
              fs.mkdirSync(path.dirname(filePath), { recursive: true });
              fs.writeFileSync(filePath, JSON.stringify(arr, null, 2));
              res.statusCode = 200;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ ok: true }));
            } catch (err) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ ok: false }));
            }
          });
        });
      },
    },
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
