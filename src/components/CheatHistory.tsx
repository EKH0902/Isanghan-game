import React from 'react';
import { MoveRecord, Piece } from '../types';
import { History, ShieldAlert, Zap } from 'lucide-react';

interface CheatHistoryProps {
  history: MoveRecord[];
  capturedWhite: Piece[];
  capturedBlack: Piece[];
}

export const CheatHistory: React.FC<CheatHistoryProps> = ({
  history,
  capturedWhite,
  capturedBlack,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col gap-4">
      {/* Captured Pieces Display */}
      <div className="flex flex-col gap-2 border-b border-slate-800 pb-3">
        <span className="text-xs font-bold font-mono-code text-slate-300">CAPTURED PIECES (포획된 기물)</span>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block mb-1">Player Captures (AI White):</span>
            <div className="flex flex-wrap gap-1 min-h-[24px]">
              {capturedWhite.length === 0 ? (
                <span className="text-slate-600 italic text-[11px]">None</span>
              ) : (
                capturedWhite.map((p, idx) => (
                  <span key={idx} className="text-amber-100 bg-slate-800 px-1.5 py-0.5 rounded text-sm font-bold shadow">
                    {p.type === 'queen' ? '♛' : p.type === 'rook' ? '♜' : p.type === 'bishop' ? '♝' : p.type === 'knight' ? '♞' : '♟'}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block mb-1">AI Captures (Player Black):</span>
            <div className="flex flex-wrap gap-1 min-h-[24px]">
              {capturedBlack.length === 0 ? (
                <span className="text-slate-600 italic text-[11px]">None</span>
              ) : (
                capturedBlack.map((p, idx) => (
                  <span key={idx} className="text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded text-sm font-bold shadow">
                    {p.type === 'queen' ? '♔' : p.type === 'rook' ? '♖' : p.type === 'bishop' ? '♗' : p.type === 'knight' ? '♘' : '♙'}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Move & Illegal Action History */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold font-mono-code text-slate-300 flex items-center gap-1.5">
            <History className="w-4 h-4 text-indigo-400" />
            MOVE & ILLEGAL LOG (이동 및 반칙 기록)
          </span>
          <span className="text-[10px] font-mono-code text-slate-500">
            Total Moves: {history.length}
          </span>
        </div>

        <div className="max-h-60 overflow-y-auto pr-1 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700">
          {history.length === 0 ? (
            <div className="text-center py-6 text-slate-500 text-xs font-mono-code italic">
              아직 진행된 이동이 없습니다. 수를 두어 게임을 시작하십시오.
            </div>
          ) : (
            history.slice().reverse().map((item) => (
              <div
                key={item.id}
                className={`p-2.5 rounded-lg border text-xs font-mono-code transition-colors ${
                  item.isCheat
                    ? 'bg-rose-950/60 border-rose-800/80 text-rose-200'
                    : item.player === 'white'
                    ? 'bg-slate-950/80 border-slate-800 text-slate-200'
                    : 'bg-indigo-950/40 border-indigo-900/60 text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400 text-[10px]">#{item.turnNumber}</span>
                    <span className={item.player === 'white' ? 'text-emerald-400' : 'text-indigo-400'}>
                      {item.player === 'white' ? '[Player]' : '[AI Engine]'}
                    </span>
                    <span>{item.notation}</span>
                  </div>

                  {item.isCheat && (
                    <span className="flex items-center gap-1 text-[10px] bg-rose-600 text-white font-bold px-2 py-0.5 rounded-full shadow">
                      <ShieldAlert className="w-3 h-3 text-yellow-300" />
                      {item.cheatName || '반칙'}
                    </span>
                  )}
                </div>

                {item.description && (
                  <div className="text-[11px] text-slate-300 pl-2 border-l-2 border-rose-500/80 mt-1">
                    {item.description}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
