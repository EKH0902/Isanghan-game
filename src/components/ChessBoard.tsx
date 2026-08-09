import React from 'react';
import { BoardGrid, Piece, PieceColor, PieceType } from '../types';
import { coordToNotation } from '../lib/chess';
import { ShieldAlert, Sparkles } from 'lucide-react';

interface ChessBoardProps {
  grid: BoardGrid;
  selectedPos: { r: number; c: number } | null;
  possibleMoves: { r: number; c: number }[];
  lastMove: { fromR: number; fromC: number; toR: number; toC: number; isCheat?: boolean; displayCoord?: string } | null;
  onSquareClick: (r: number, c: number) => void;
  turn: 'white' | 'black';
  isAITinking: boolean;
  isGlitching: boolean;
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

export const ChessBoard: React.FC<ChessBoardProps> = ({
  grid,
  selectedPos,
  possibleMoves,
  lastMove,
  onSquareClick,
  turn,
  isAITinking,
  isGlitching,
}) => {
  const isSelected = (r: number, c: number) => selectedPos?.r === r && selectedPos?.c === c;
  const isPossible = (r: number, c: number) => possibleMoves.some(m => m.r === r && m.c === c);
  const isLastMoveSquare = (r: number, c: number) => {
    if (!lastMove) return false;
    return (lastMove.fromR === r && lastMove.fromC === c) || (lastMove.toR === r && lastMove.toC === c);
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Glitch Overlay Banner when AI Cheats */}
      {isGlitching && (
        <div className="absolute -top-12 z-20 flex items-center gap-2 bg-rose-600 text-white font-mono-code px-4 py-1.5 rounded-lg shadow-lg animate-bounce border border-rose-400">
          <ShieldAlert className="w-5 h-5 text-yellow-300 animate-spin" />
          <span className="font-bold text-sm tracking-wide">[SYSTEM ALERT] C AI ENGINE EXECUTED ILLEGAL ACTION</span>
        </div>
      )}

      <div className={`relative bg-slate-900 p-4 rounded-2xl shadow-2xl border border-slate-800 transition-all duration-300 ${isGlitching ? 'animate-glitch border-rose-500 shadow-rose-900/50' : ''}`}>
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

        {/* Bottom Turn Indicator Bar */}
        <div className="mt-3 flex items-center justify-between px-2 pt-2 border-t border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${turn === 'white' ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`}></span>
            <span className="font-semibold text-slate-300">
              {turn === 'white' ? '플레이어 (White) Turn' : 'C AI Engine (Black) Thinking...'}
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
};
