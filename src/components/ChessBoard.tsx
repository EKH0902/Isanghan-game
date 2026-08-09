import React from 'react';
import { BoardGrid, Piece, PieceColor, PieceType } from '../types';
import { coordToNotation } from '../lib/chess';
import { ShieldAlert, Sparkles, HelpCircle, Info } from 'lucide-react';

interface ChessBoardProps {
  grid: BoardGrid;
  selectedPos: { r: number; c: number } | null;
  possibleMoves: { r: number; c: number }[];
  lastMove: { fromR: number; fromC: number; toR: number; toC: number; isCheat?: boolean; displayCoord?: string } | null;
  onSquareClick: (r: number, c: number) => void;
  turn: 'white' | 'black';
  isAITinking: boolean;
  dialogue?: string;
}

// Unicode Chess Symbols with beautiful styling
const PIECE_UNICODE: Record<PieceColor, Record<PieceType, string>> = {
  white: {
    king: '♔',
    queen: '♕',
    rook: '♖',
    bishop: '♗',
    knight: '♘',
    pawn: '♙',
  },
  black: {
    king: '♚',
    queen: '♛',
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    pawn: '♟',
  },
};

const PIECE_NAMES_KR: Record<PieceType, string> = {
  pawn: '폰 (Pawn)',
  knight: '나이트 (Knight)',
  bishop: '비숍 (Bishop)',
  rook: '룩 (Rook)',
  queen: '퀸 (Queen)',
  king: '킹 (King)',
};

const PIECE_HELP_KR: Record<PieceType, string> = {
  pawn: '앞으로 1칸 (첫 수엔 2칸 가능) 이동하며, 대각선 앞의 적 기물을 포획합니다.',
  knight: 'L자 모양(2칸+1칸)으로 이동하며, 다른 기물을 넘어서 이동할 수 있습니다.',
  bishop: '대각선 방향으로 가로막히지 않는 한 원하는 만큼 이동합니다.',
  rook: '상하좌우 직선 방향으로 가로막히지 않는 한 원하는 만큼 이동합니다.',
  queen: '직선 및 대각선 모든 방향으로 가로막히지 않는 한 자유롭게 이동합니다.',
  king: '상하좌우 및 대각선 주변 8방향으로 1칸씩 이동합니다.',
};

export const ChessBoard: React.FC<ChessBoardProps> = React.memo(({
  grid,
  selectedPos,
  possibleMoves,
  lastMove,
  onSquareClick,
  turn,
  isAITinking,
  dialogue,
}) => {
  const isSelected = (r: number, c: number) => selectedPos?.r === r && selectedPos?.c === c;
  const isPossible = (r: number, c: number) => possibleMoves.some(m => m.r === r && m.c === c);
  const isLastMoveSquare = (r: number, c: number) => {
    if (!lastMove) return false;
    return (lastMove.fromR === r && lastMove.fromC === c) || (lastMove.toR === r && lastMove.toC === c);
  };

  const selectedPiece = selectedPos ? grid[selectedPos.r][selectedPos.c] : null;

  return (
    <div className="relative flex flex-col items-center w-full max-w-xl">
      {/* Top AI Action Banner */}
      <div className="w-full mb-3 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/80 rounded-xl p-3 shadow-lg flex items-center gap-3">
        <div className={`p-2 rounded-lg flex-shrink-0 ${lastMove?.isCheat ? 'bg-rose-900/80 text-rose-400 border border-rose-700' : 'bg-indigo-900/80 text-indigo-300 border border-indigo-700'}`}>
          {lastMove?.isCheat ? <ShieldAlert className="w-5 h-5 animate-pulse" /> : <Sparkles className="w-5 h-5" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between text-[11px] font-mono-code text-indigo-300 font-bold mb-0.5">
            <span>AI 행동 브리핑</span>
            {lastMove?.isCheat && <span className="text-rose-400 text-[10px] bg-rose-950 px-1.5 py-0.5 rounded border border-rose-800 font-bold">[특수 반칙 감지]</span>}
          </div>
          <p className="text-xs md:text-sm font-mono-code text-slate-100 font-medium leading-snug truncate">
            "{dialogue || '저는 기물 폰을 d7에서 d5로 정당하게 옮깁니다.'}"
          </p>
        </div>
      </div>

      <div className="relative bg-slate-900 p-4 rounded-2xl shadow-2xl border border-slate-800 transition-all duration-300 w-full flex flex-col items-center">
        {/* Top File Labels */}
        <div className="grid grid-cols-8 text-center text-xs text-slate-400 font-mono-code mb-1 pl-6 pr-1">
          {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(file => (
            <div key={file} className="w-12 md:w-16">{file}</div>
          ))}
        </div>

        <div className="flex">
          {/* Rank Labels (8-1) */}
          <div className="grid grid-rows-8 text-center text-xs text-slate-400 font-mono-code pr-2 my-auto">
            {[8, 7, 6, 5, 4, 3, 2, 1].map(rank => (
              <div key={rank} className="h-12 md:h-16 flex items-center justify-center font-semibold">{rank}</div>
            ))}
          </div>

          {/* 8x8 Chess Grid */}
          <div className="grid grid-cols-8 grid-rows-8 gap-0 border-2 border-slate-700 rounded-lg overflow-hidden shadow-inner">
            {grid.map((row, r) =>
              row.map((piece, c) => {
                const isLight = (r + c) % 2 === 0;
                const selected = isSelected(r, c);
                const possible = isPossible(r, c);
                const isLast = isLastMoveSquare(r, c);
                const isIllegalMoveSquare = isLast && lastMove?.isCheat;

                return (
                  <button
                    key={`${r}-${c}`}
                    id={`square-${r}-${c}`}
                    onClick={() => onSquareClick(r, c)}
                    disabled={turn === 'black' || isAITinking}
                    className={`
                      relative w-12 h-12 md:w-16 md:h-16 flex items-center justify-center font-bold text-3xl md:text-4xl transition-all duration-150 select-none focus:outline-none
                      ${isLight ? 'bg-amber-100/90 text-slate-900' : 'bg-emerald-800/90 text-slate-100'}
                      ${selected ? 'ring-4 ring-yellow-400 z-10 scale-105 bg-yellow-200/80' : ''}
                      ${isLast && !selected ? (isIllegalMoveSquare ? 'bg-rose-500/80 text-white animate-pulse' : 'bg-amber-300/70') : ''}
                      ${turn === 'white' && !isAITinking ? 'hover:brightness-110 cursor-pointer' : 'cursor-default'}
                    `}
                  >
                    {/* Legal move indicator dot / highlight */}
                    {possible && !piece && (
                      <span className="w-4 h-4 bg-emerald-400/80 rounded-full shadow-md animate-pulse"></span>
                    )}
                    {possible && piece && (
                      <span className="absolute inset-0 border-4 border-rose-500/80 rounded-sm"></span>
                    )}

                    {/* Piece icon */}
                    {piece && (
                      <span
                        className={`
                          transition-transform duration-200 transform hover:scale-110 drop-shadow-md
                          ${piece.color === 'white' ? 'text-amber-50 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]' : 'text-slate-950 drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]'}
                        `}
                      >
                        {PIECE_UNICODE[piece.color][piece.type]}
                      </span>
                    )}

                    {/* Square coordinate text in corner */}
                    <span className="absolute bottom-0.5 right-1 text-[9px] opacity-30 font-mono-code font-normal">
                      {coordToNotation(r, c)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Piece Beginner Guidance Card */}
        {selectedPiece ? (
          <div className="w-full mt-3 bg-slate-950/90 border border-emerald-500/50 rounded-xl p-3 text-xs font-mono-code animate-fade-in">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold mb-1">
              <Info className="w-4 h-4" />
              <span>선택한 기물: {PIECE_NAMES_KR[selectedPiece.type]} ({coordToNotation(selectedPos!.r, selectedPos!.c)})</span>
            </div>
            <p className="text-slate-300 leading-snug">
              💡 {PIECE_HELP_KR[selectedPiece.type]} 초록색 점 위치를 클릭하면 이동할 수 있습니다.
            </p>
          </div>
        ) : (
          <div className="w-full mt-3 bg-slate-950/40 border border-slate-800 rounded-xl p-2.5 text-[11px] font-mono-code text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
              <span>초보자 팁: 움직일 내 기물(흰색)을 클릭해보세요.</span>
            </span>
            <span className="text-indigo-400 font-medium">체스 가이드 활성화</span>
          </div>
        )}

        {/* Bottom Turn Indicator Bar */}
        <div className="mt-3 flex items-center justify-between px-2 pt-2 border-t border-slate-800 text-xs w-full">
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${turn === 'white' ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`}></span>
            <span className="font-semibold text-slate-300">
              {turn === 'white' ? '플레이어 (White) 턴' : 'C AI 연산 엔진 (Black) 연산 중...'}
            </span>
          </div>

          {lastMove?.isCheat && (
            <div className="flex items-center gap-1.5 text-rose-400 font-mono-code text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>특수 수: {lastMove.displayCoord || 'Illegal Action'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
