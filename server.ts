import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { execFile, exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const execAsync = promisify(exec);
const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureCEngineCompiled() {
  const binaryPath = path.join(process.cwd(), "illegal_chess");
  if (!fs.existsSync(binaryPath)) {
    console.log("C Binary not found. Building C engine with make...");
    try {
      await execAsync("make clean && make", { cwd: process.cwd() });
      console.log("C Engine compiled successfully!");
    } catch (err) {
      console.error("Error compiling C engine:", err);
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Ensure C binary is built
  await ensureCEngineCompiled();

  // API Routes
  app.get("/api/health", (req, res) => {
    const binaryExists = fs.existsSync(path.join(process.cwd(), "illegal_chess"));
    res.json({ status: "ok", c_engine_compiled: binaryExists });
  });

  app.post("/api/ai-step", async (req, res) => {
    try {
      const { level = 2, personality = 2, depth = 2, boardState } = req.body;
      const binaryPath = path.join(process.cwd(), "illegal_chess");

      if (!fs.existsSync(binaryPath)) {
        await ensureCEngineCompiled();
      }

      const { stdout, stderr } = await execFileAsync(binaryPath, [
        "--api", "ai_step",
        String(level),
        String(personality),
        String(depth)
      ]);

      if (stderr && stderr.trim()) {
        console.warn("C Engine stderr:", stderr);
      }

      const result = JSON.parse(stdout);
      res.json(result);
    } catch (error: any) {
      console.error("Failed to run C engine AI step:", error);
      res.status(500).json({
        error: "C Engine Execution Failed",
        message: error.message || String(error)
      });
    }
  });

  app.post("/api/recompile-c", async (req, res) => {
    try {
      const { stdout, stderr } = await execAsync("make clean && make", { cwd: process.cwd() });
      res.json({ success: true, stdout, stderr });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Vite Middleware or Production Static Fallback
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
