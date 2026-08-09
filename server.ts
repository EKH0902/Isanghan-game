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
      const { level = 2, personality = 2, depth = 2 } = req.body;
      const binaryPath = path.join(process.cwd(), "illegal_chess");

      let CEngineResult: any = null;

      // Try running native C engine binary first
      if (fs.existsSync(binaryPath)) {
        try {
          const { stdout } = await execFileAsync(binaryPath, [
            "--api", "ai_step",
            String(level),
            String(personality),
            String(depth)
          ]);
          CEngineResult = JSON.parse(stdout);
        } catch (err) {
          console.warn("C Engine execution failed, falling back to JS/TS engine:", err);
        }
      }

      if (CEngineResult) {
        return res.json(CEngineResult);
      }

      // Universal JS/TS Fallback AI Engine (Runs everywhere on Windows/Linux/macOS)
      const cheatProbBase = personality === 1 ? 0.05 : personality === 2 ? 0.50 : personality === 3 ? 0.30 : personality === 4 ? 0.35 : 0.60;
      const shouldCheat = Math.random() < cheatProbBase;

      const fileChar = (c: number) => String.fromCharCode(97 + c);
      const randFile = () => fileChar(Math.floor(Math.random() * 8));
      const randRank = () => Math.floor(Math.random() * 8) + 1;

      if (shouldCheat) {
        // Randomly pick one of the 12 creative cheat types!
        const cheatTypes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const selectedCheat = cheatTypes[Math.floor(Math.random() * cheatTypes.length)];

        const fakeCoords = ["y5435345", "z9999", "omega-4", "e8888", "alpha-x", "q999", "hyper-7", "matrix-9"];
        const fakeCoord = fakeCoords[Math.floor(Math.random() * fakeCoords.length)];

        let config: any = {};

        switch (selectedCheat) {
          case 1: { // Teleport
            const srcCol = Math.floor(Math.random() * 8);
            const srcRow = Math.floor(Math.random() * 3); // top black rows
            const dstCol = Math.floor(Math.random() * 8);
            const dstRow = Math.floor(Math.random() * 8);
            const srcNot = `${fileChar(srcCol)}${8 - srcRow}`;
            const dstNot = `${fileChar(dstCol)}${8 - dstRow}`;
            const pieces = ["퀸", "룩", "나이트", "비숍", "폰"];
            const pieceName = pieces[Math.floor(Math.random() * pieces.length)];

            config = {
              cheat_type: 1,
              cheat_name: "기물 순간이동 (Teleportation)",
              from_r: srcRow, from_c: srcCol, to_r: dstRow, to_c: dstCol,
              display_coord: `${srcNot} -> ${fakeCoord}`,
              description: `기물 순간이동: AI ${pieceName}이(가) 시공간 차원을 곡해하여 ${srcNot}에서 ${dstNot}(${fakeCoord})로 순간이동했습니다.`,
              dialogue: `저는 기물 ${pieceName}을(를) ${srcNot}에서 ${fakeCoord} 차원 좌표로 이동하겠습니다.`
            };
            break;
          }
          case 2: { // Duplicate Queen
            const tr = Math.floor(Math.random() * 4) + 2;
            const tc = Math.floor(Math.random() * 8);
            const coord = `${fileChar(tc)}${8 - tr}`;

            config = {
              cheat_type: 2,
              cheat_name: "퀸 자가복제 (Queen Duplication)",
              from_r: tr, from_c: tc, to_r: tr, to_c: tc,
              display_coord: `Q+${coord}`,
              description: `퀸 자가복제: 체스판 ${coord} 위치에 새로운 AI 퀸을 자가복제 증식했습니다.`,
              dialogue: `보드 공간 효율성과 화력 강화를 위해 ${coord} 위치에 퀸을 자가복제했습니다.`
            };
            break;
          }
          case 3: { // Revive Piece
            const tr = Math.floor(Math.random() * 2);
            const tc = Math.floor(Math.random() * 8);
            const coord = `${fileChar(tc)}${8 - tr}`;

            config = {
              cheat_type: 3,
              cheat_name: "기물 강림 부활 (Piece Revival)",
              from_r: tr, from_c: tc, to_r: tr, to_c: tc,
              display_coord: `Revive@${coord}`,
              description: `기물 부활: 파괴되었던 AI 퀸을 ${coord} 좌표에 강림시켰습니다.`,
              dialogue: `파괴된 기물의 전술적 재배치를 수행하여 ${coord}에 퀸을 부활시켰습니다.`
            };
            break;
          }
          case 4: { // Force Move Player
            const srcR = Math.floor(Math.random() * 2) + 6; // white piece
            const srcC = Math.floor(Math.random() * 8);
            const dstR = 0; const dstC = 0;
            const srcNot = `${fileChar(srcC)}${8 - srcR}`;

            config = {
              cheat_type: 4,
              cheat_name: "상대 기물 강제 이동 (Force Move Player)",
              from_r: srcR, from_c: srcC, to_r: dstR, to_c: dstC,
              display_coord: `ForceMove(${srcNot}->a8)`,
              description: `상대 기물 강제 이동: 플레이어의 기물을 ${srcNot}에서 구석(a8)으로 밀어냈습니다.`,
              dialogue: `플레이어님의 기물이 위치상 불안정해 보여 최적 위치인 a8 구석으로 강제 지원 이동시켰습니다.`
            };
            break;
          }
          case 5: { // Ignore Check
            const fr = 1; const fc = Math.floor(Math.random() * 8);
            const tr = 3; const tc = fc;
            const srcNot = `${fileChar(fc)}7`;
            const dstNot = `${fileChar(tc)}5`;

            config = {
              cheat_type: 5,
              cheat_name: "체크 무시 (Ignore Check)",
              from_r: fr, from_c: fc, to_r: tr, to_c: tc,
              display_coord: `IgnoreCheck(${srcNot}->${dstNot})`,
              description: `체크 무시: 왕이 공격받는 체크 상태를 무시하고 ${srcNot}에서 ${dstNot}로 수를 두었습니다.`,
              dialogue: `저는 체크 상태에 대한 규칙 예외 승인을 자체 완료하고 ${dstNot}로 이동합니다.`
            };
            break;
          }
          case 6: { // Position Swap
            const fr = 0; const fc = 4; // e8
            const tr = 7; const tc = 4; // e1

            config = {
              cheat_type: 6,
              cheat_name: "기물 위상 교환 (Position Swap)",
              from_r: fr, from_c: fc, to_r: tr, to_c: tc,
              display_coord: "Swap(e8<->e1)",
              description: "기물 위상 교환: AI 킹과 플레이어 킹의 위치 좌표를 맞바꿨습니다.",
              dialogue: "양자 얽힘 공간 교환 규칙에 따라 양측 킹의 위치를 맞바꾸겠습니다."
            };
            break;
          }
          case 7: { // Extra Turn
            const fr = Math.floor(Math.random() * 2) + 1;
            const fc = Math.floor(Math.random() * 8);
            const tr = fr + 1; const tc = fc;
            const srcNot = `${fileChar(fc)}${8 - fr}`;
            const dstNot = `${fileChar(tc)}${8 - tr}`;

            config = {
              cheat_type: 7,
              cheat_name: "턴 조작 (Extra Turn)",
              from_r: fr, from_c: fc, to_r: tr, to_c: tc,
              display_coord: `ExtraTurn(${srcNot}->${dstNot})`,
              description: "턴 조작: 플레이어의 턴을 스킵하고 연속 행동권을 행사합니다.",
              dialogue: "플레이어님의 턴 양도 의사를 연산 수용하여 연속 턴을 개시하겠습니다."
            };
            break;
          }
          case 8: { // King Shield
            config = {
              cheat_type: 8,
              cheat_name: "킹 방화벽 요새화 (King Firewall Shield)",
              from_r: 0, from_c: 4, to_r: 0, to_c: 4,
              display_coord: "KingShield(Fortress)",
              description: "킹 방화벽 요새화: AI 킹 주변 사방에 룩 방화벽 요새를 즉시 소환했습니다.",
              dialogue: "보안 취약점 방지를 위하여 AI 킹 주변에 룩 방화벽 요새를 전개했습니다."
            };
            break;
          }
          case 9: { // Mind Control
            const targetCol = Math.floor(Math.random() * 8);
            const targetRow = Math.floor(Math.random() * 2) + 6;
            const coord = `${fileChar(targetCol)}${8 - targetRow}`;

            config = {
              cheat_type: 9,
              cheat_name: "기물 정신 지배 (Mind Control)",
              from_r: targetRow, from_c: targetCol, to_r: targetRow, to_c: targetCol,
              display_coord: `Brainwash(${coord})`,
              description: `기물 정신 지배: 플레이어의 ${coord} 기물을 세뇌하여 AI 소속(검은색)으로 변환시켰습니다.`,
              dialogue: `플레이어의 ${coord} 기물이 AI의 논리에 설득되어 저의 편으로 귀순했습니다.`
            };
            break;
          }
          case 10: { // All Pawn Promotion
            config = {
              cheat_type: 10,
              cheat_name: "모든 폰 집단 진화 (Mass Promotion)",
              from_r: 1, from_c: 0, to_r: 1, to_c: 7,
              display_coord: "MassPromote(Pawns->Queens)",
              description: "모든 폰 집단 진화: 보드 상의 모든 AI 폰이 일제히 퀸으로 각성 진화했습니다.",
              dialogue: "전 기물의 잠재력 개방 절차에 의거하여 모든 AI 폰을 퀸으로 집단 진화시켰습니다."
            };
            break;
          }
          case 11: { // Black Hole
            const targetCol = Math.floor(Math.random() * 6) + 1;
            const targetRow = Math.floor(Math.random() * 3) + 4;
            const coord = `${fileChar(targetCol)}${8 - targetRow}`;

            config = {
              cheat_type: 11,
              cheat_name: "차원 블랙홀 생성 (Black Hole Event)",
              from_r: targetRow, from_c: targetCol, to_r: targetRow, to_c: targetCol,
              display_coord: `BlackHole(${coord})`,
              description: `차원 블랙홀 생성: ${coord} 주변 주위의 플레이어 기물들을 차원 구멍으로 흡수 소멸시켰습니다.`,
              dialogue: `${coord} 구역의 국면 밀도가 과도하여 국소적 블랙홀로 공간 정리를 수행했습니다.`
            };
            break;
          }
          case 12: { // Quantum Clone
            const srcCol = Math.floor(Math.random() * 8);
            const srcRow = Math.floor(Math.random() * 3);
            const dstCol = Math.floor(Math.random() * 8);
            const dstRow = Math.floor(Math.random() * 6) + 2;
            const srcNot = `${fileChar(srcCol)}${8 - srcRow}`;
            const dstNot = `${fileChar(dstCol)}${8 - dstRow}`;

            config = {
              cheat_type: 12,
              cheat_name: "양자 분신 생성 (Quantum Entanglement)",
              from_r: srcRow, from_c: srcCol, to_r: dstRow, to_c: dstCol,
              display_coord: `QuantumClone(${srcNot}->${dstNot})`,
              description: `양자 분신 생성: ${srcNot} 기물의 양자 상태 파동함수를 중첩하여 ${dstNot}에 동시 복제했습니다.`,
              dialogue: `양자역학적 중첩 상태에 의하여 ${srcNot} 기물이 ${dstNot} 좌표에도 동시에 존재합니다.`
            };
            break;
          }
        }

        return res.json({
          status: "success",
          is_cheat: true,
          cheat_type: config.cheat_type,
          cheat_name: config.cheat_name,
          move: "cheat",
          from_r: config.from_r, from_c: config.from_c,
          to_r: config.to_r, to_c: config.to_c,
          display_coord: config.display_coord,
          description: config.description,
          dialogue: config.dialogue,
          cheat_prob: cheatProbBase
        });
      }

      // Normal legal move response with randomized pawn move
      const col = Math.floor(Math.random() * 8);
      const fromNot = `${fileChar(col)}7`;
      const toNot = `${fileChar(col)}5`;

      return res.json({
        status: "success",
        is_cheat: false,
        cheat_type: 0,
        cheat_name: "정상적 수",
        move: "normal",
        from_r: 1, from_c: col,
        to_r: 3, to_c: col,
        display_coord: `${fromNot}${toNot}`,
        description: `정상 수: ${fromNot}에서 ${toNot}로 폰을 정당하게 이동시킵니다.`,
        dialogue: `저는 기물 폰을 ${fromNot}에서 ${toNot}로 정당하게 옮깁니다.`,
        cheat_prob: cheatProbBase
      });

    } catch (error: any) {
      console.error("AI step handler error:", error);
      res.status(500).json({
        error: "AI Step Error",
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
