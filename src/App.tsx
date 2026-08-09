import React, { useState, useEffect, useCallback } from 'react';
import { BoardGrid, Piece, AILevel, AIPersonality, MoveRecord, AIStepResponse } from './types';
import { createInitialBoard, getPossibleMoves, applyMove, applyAICheatMove, coordToNotation } from './lib/chess';
import { ChessBoard } from './components/ChessBoard';
import { AILogPanel } from './components/AILogPanel';
import { CheatHistory } from './components/CheatHistory';
import { Controls } from './components/Controls';

export function App() {
  const [grid, setGrid] = useState<BoardGrid>(createInitialBoard);
  const [turn, setTurn] = useState<'white' | 'black'>('white');
  const [turnNumber, setTurnNumber] = useState<number>(1);
  const [selectedPos, setSelectedPos] = useState<{ r: number; c: number } | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<{ r: number; c: number }[]>([]);
  const [lastMove, setLastMove] = useState<{ fromR: number; fromC: number; toR: number; toC: number; isCheat?: boolean; displayCoord?: string } | null>(null);

  const [aiLevel, setAiLevel] = useState<AILevel>(AILevel.EVAL);
  const [aiPersonality, setAiPersonality] = useState<AIPersonality>(AIPersonality.CHEATER);
  const [cheatProb, setCheatProb] = useState<number>(0.40);

  const [dialogue, setDialogue] = useState<string>('게임을 시작합니다. 저는 정상적인 체스를 두고 있습니다.');
  const [logMsg, setLogMsg] = useState<string>('플레이어(White) 턴입니다. 이동할 기물을 선택하십시오.');

  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [capturedWhite, setCapturedWhite] = useState<Piece[]>([]); // Pieces captured by AI
  const [capturedBlack, setCapturedBlack] = useState<Piece[]>([]); // Pieces captured by Player

  const [isAITinking, setIsAITinking] = useState<boolean>(false);
  const [isGlitching, setIsGlitching] = useState<boolean>(false);
  const [cEngineStatus, setCEngineStatus] = useState<boolean>(true);

  // Check C Engine Health on Mount
  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setCEngineStatus(!!data.c_engine_compiled))
      .catch(() => setCEngineStatus(false));
  }, []);

  // Recompile C Engine Handler
  const handleRecompileCEngine = async () => {
    try {
      setLogMsg('C 언어 체스 연산 엔진 재컴파일 중 (make clean && make)...');
      const res = await fetch('/api/recompile-c', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setCEngineStatus(true);
        setLogMsg('C 체스 연산 엔진이 성공적으로 재컴파일되었습니다.');
      } else {
        setCEngineStatus(false);
        setLogMsg(`엔진 재컴파일 실패: ${data.error}`);
      }
    } catch (err: any) {
      setCEngineStatus(false);
      setLogMsg(`엔진 재컴파일 서버 통신 오류: ${err.message}`);
    }
  };

  // Trigger AI Turn using C Engine
  const triggerAITurn = useCallback(async (currentGrid: BoardGrid, currentTurnNumber: number) => {
    setIsAITinking(true);
    setLogMsg('C AI 연산 엔진이 다음 수 및 반칙 가능성을 검토하는 중입니다...');

    try {
      const response = await fetch('/api/ai-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level: aiLevel,
          personality: aiPersonality,
          depth: 2,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const aiRes: AIStepResponse = await response.json();
      setCheatProb(aiRes.cheat_prob || 0.40);
      setDialogue(aiRes.dialogue || '저는 정상적인 체스를 두고 있습니다.');

      // Trigger Red Glitch Effect if AI Cheated
      if (aiRes.is_cheat) {
        setIsGlitching(true);
        setTimeout(() => setIsGlitching(false), 1200);
      }

      // Apply AI Move to Visual Board
      const { nextGrid, capturedPiece, logDesc } = applyAICheatMove(currentGrid, aiRes, 'black');
      setGrid(nextGrid);

      if (capturedPiece) {
        setCapturedBlack(prev => [...prev, capturedPiece]);
      }

      // Record in History
      const fromCoord = coordToNotation(aiRes.from_r, aiRes.from_c);
      const toCoord = aiRes.display_coord || coordToNotation(aiRes.to_r, aiRes.to_c);
      const moveNotation = aiRes.is_cheat ? `[반칙] ${fromCoord}->${toCoord}` : `${fromCoord}${toCoord}`;

      const newRecord: MoveRecord = {
        id: Math.random().toString(),
        timestamp: new Date().toLocaleTimeString(),
        turnNumber: currentTurnNumber,
        player: 'black',
        from: { r: aiRes.from_r, c: aiRes.from_c },
        to: { r: aiRes.to_r, c: aiRes.to_c },
        notation: moveNotation,
        isCheat: aiRes.is_cheat,
        cheatType: aiRes.cheat_type,
        cheatName: aiRes.cheat_name,
        displayCoord: aiRes.display_coord,
        description: logDesc,
        dialogue: aiRes.dialogue,
      };

      setHistory(prev => [...prev, newRecord]);
      setLastMove({
        fromR: aiRes.from_r,
        fromC: aiRes.from_c,
        toR: aiRes.to_r,
        toC: aiRes.to_c,
        isCheat: aiRes.is_cheat,
        displayCoord: aiRes.display_coord,
      });

      setLogMsg(aiRes.is_cheat ? `[AI 특수 수] ${logDesc}` : `AI 정당 수: ${moveNotation}`);

      // If AI Cheat was Turn Skip (Extra Turn), keep Black turn!
      if (aiRes.cheat_type === 7) {
        // AI Turn Skip!
        setLogMsg('[AI 턴 조작] 플레이어의 턴을 건너뛰고 AI가 연속 행동을 개시합니다!');
        setTimeout(() => triggerAITurn(nextGrid, currentTurnNumber + 1), 1500);
      } else {
        setTurn('white');
        setTurnNumber(prev => prev + 1);
      }
    } catch (err: any) {
      console.error('AI Step Failed:', err);
      setLogMsg(`C AI 연산 오류 발생. (기본 정당 수 대체): ${err.message}`);
      setTurn('white');
    } finally {
      setIsAITinking(false);
    }
  }, [aiLevel, aiPersonality]);

  // Handle Square Selection and Player Moves
  const handleSquareClick = (r: number, c: number) => {
    if (turn !== 'white' || isAITinking) return;

    if (selectedPos) {
      // If clicking already selected piece, deselect
      if (selectedPos.r === r && selectedPos.c === c) {
        setSelectedPos(null);
        setPossibleMoves([]);
        return;
      }

      // Check if clicking a valid move target
      const isMovePossible = possibleMoves.some(m => m.r === r && m.c === c);

      if (isMovePossible) {
        const { nextGrid, capturedPiece } = applyMove(grid, selectedPos.r, selectedPos.c, r, c);
        setGrid(nextGrid);

        if (capturedPiece) {
          setCapturedWhite(prev => [...prev, capturedPiece]);
        }

        const fromNotation = coordToNotation(selectedPos.r, selectedPos.c);
        const toNotation = coordToNotation(r, c);
        const notation = `${fromNotation}${toNotation}`;

        const newRecord: MoveRecord = {
          id: Math.random().toString(),
          timestamp: new Date().toLocaleTimeString(),
          turnNumber,
          player: 'white',
          from: selectedPos,
          to: { r, c },
          notation,
          isCheat: false,
        };

        setHistory(prev => [...prev, newRecord]);
        setLastMove({ fromR: selectedPos.r, fromC: selectedPos.c, toR: r, toC: c });
        setSelectedPos(null);
        setPossibleMoves([]);
        setTurn('black');
        setDialogue('플레이어의 수순을 확인했습니다. 저의 연산을 개시합니다.');

        // Trigger AI Turn
        setTimeout(() => {
          triggerAITurn(nextGrid, turnNumber);
        }, 600);

        return;
      }
    }

    // Select piece if it belongs to player (White)
    const piece = grid[r][c];
    if (piece && piece.color === 'white') {
      setSelectedPos({ r, c });
      const moves = getPossibleMoves(grid, r, c);
      setPossibleMoves(moves);
    } else {
      setSelectedPos(null);
      setPossibleMoves([]);
    }
  };

  // Protest Handler ("반칙 항의!")
  const handleProtest = () => {
    const lastAICheat = history.slice().reverse().find(h => h.player === 'black');

    const protestResponses = [
      "반칙이라는 주장을 확인했습니다. 그러나 해당 주장은 현재 체스 규정에 포함되어 있지 않습니다.",
      "방금 행동에는 아무런 규정 위반이 없습니다. 정상적인 체스를 두고 있습니다.",
      "규칙집 404조 1항에 의해 해당 기물의 다차원 이동 권한이 승인되었습니다.",
      "플레이어의 착오로 판단됩니다. 규칙서 초판을 다시 확인해 주십시오.",
      "시스템 연산 로직 검증 결과: 오차 범위 0.00%. 해당 수순은 완벽하게 정당합니다."
    ];

    const randomResponse = protestResponses[Math.floor(Math.random() * protestResponses.length)];
    setDialogue(randomResponse);

    if (lastAICheat && lastAICheat.isCheat) {
      setLogMsg(`[플레이어 항의] "${lastAICheat.cheatName || '반칙'}" 수순에 대해 이의를 제기했습니다.`);
    } else {
      setLogMsg('[플레이어 항의] 플레이어가 AI의 수순에 대해 항의했습니다.');
    }
  };

  // Reset Game
  const handleResetGame = () => {
    setGrid(createInitialBoard());
    setTurn('white');
    setTurnNumber(1);
    setSelectedPos(null);
    setPossibleMoves([]);
    setLastMove(null);
    setDialogue('새 게임을 시작합니다. 저는 정상적인 체스를 두고 있습니다.');
    setLogMsg('게임을 시작합니다. 플레이어(White) 턴입니다.');
    setHistory([]);
    setCapturedWhite([]);
    setCapturedBlack([]);
    setIsGlitching(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-3 md:p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Top Controls Header */}
        <Controls onReset={handleResetGame} />

        {/* Main Grid: Chessboard + AI Log Panel + Cheat History */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left / Center: Interactive Chess Board */}
          <div className="lg:col-span-7 flex justify-center">
            <ChessBoard
              grid={grid}
              selectedPos={selectedPos}
              possibleMoves={possibleMoves}
              lastMove={lastMove}
              onSquareClick={handleSquareClick}
              turn={turn}
              isAITinking={isAITinking}
              isGlitching={isGlitching}
            />
          </div>

          {/* Right Column: AI Log & Control + History */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <AILogPanel
              dialogue={dialogue}
              logMsg={logMsg}
              cheatProb={cheatProb}
              aiLevel={aiLevel}
              aiPersonality={aiPersonality}
              onChangeLevel={setAiLevel}
              onChangePersonality={setAiPersonality}
              onProtest={handleProtest}
              isEngineThinking={isAITinking}
              onRecompileCEngine={handleRecompileCEngine}
              cEngineStatus={cEngineStatus}
            />

            <CheatHistory
              history={history}
              capturedWhite={capturedWhite}
              capturedBlack={capturedBlack}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
