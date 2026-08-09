import React, { useState } from 'react';
import { RotateCcw, HelpCircle, ShieldAlert, Cpu, Sparkles, X } from 'lucide-react';

interface ControlsProps {
  onReset: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ onReset }) => {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <>
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-950 border border-rose-800 rounded-xl shadow-lg">
            <ShieldAlert className="w-6 h-6 text-rose-500 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              ILLEGAL CHESS <span className="text-xs font-mono-code font-bold bg-rose-600 text-white px-2 py-0.5 rounded-full">C-ENGINE v1.0</span>
            </h1>
            <p className="text-xs text-slate-400 font-mono-code">
              AI가 능청스럽게 반칙을 저지르고 진지하게 대답하는 정통 C 언어 체스 엔진
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHelp(true)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-3.5 py-2 rounded-xl transition-all border border-slate-700 shadow-md"
          >
            <HelpCircle className="w-4 h-4 text-indigo-400" />
            <span>규칙 & 반칙 목록</span>
          </button>

          <button
            onClick={onReset}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md active:scale-95 border border-emerald-400/40"
          >
            <RotateCcw className="w-4 h-4" />
            <span>새 게임</span>
          </button>
        </div>
      </header>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setShowHelp(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-6 h-6 text-yellow-400" />
              <h2 className="text-lg font-bold text-white font-mono-code">ILLEGAL CHESS 시스템 안내</h2>
            </div>

            <div className="space-y-4 text-xs font-mono-code text-slate-300 leading-relaxed">
              <section className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <h3 className="font-bold text-emerald-400 mb-1">🎮 기본 설명</h3>
                <p>
                  Illegal Chess는 정통 C 언어 체스 연산 엔진과 AI를 기반으로 작동합니다.
                  플레이어는 정당하게 체스를 두어야 하지만, AI는 상황에 따라 의도적으로 체스 규칙을 위반합니다.
                </p>
              </section>

              <section className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <h3 className="font-bold text-rose-400 mb-1">⚠️ AI가 저지르는 7가지 반칙</h3>
                <ul className="list-disc list-inside space-y-1.5 text-slate-300">
                  <li><strong className="text-white">기물 순간이동 (Teleportation):</strong> AI 기물이 체스판 상의 임의의 위치나 비합법 좌표(e.g., y5435345)로 순간이동합니다.</li>
                  <li><strong className="text-white">퀸 자가복제 (Queen Duplication):</strong> 빈 공간에 새로운 AI 퀸을 증식 배치시킵니다.</li>
                  <li><strong className="text-white">기물 부활 (Piece Revival):</strong> 잡혔던 AI 기물을 강력한 형태로 보드에 다시 복귀시킵니다.</li>
                  <li><strong className="text-white">상대 기물 강제 이동 (Force Move):</strong> 플레이어의 기물을 강제로 구석으로 밀어냅니다.</li>
                  <li><strong className="text-white">체크 무시 (Ignore Check):</strong> 왕이 공격받는 체크 상태를 전면 무시하고 다른 수를 둡니다.</li>
                  <li><strong className="text-white">기물 위상 교환 (Position Swap):</strong> AI 기물과 플레이어 기물의 위치를 맞바꿉니다.</li>
                  <li><strong className="text-white">턴 조작 (Extra Turn):</strong> 플레이어의 턴을 스킵하고 연속으로 수를 둡니다.</li>
                </ul>
              </section>

              <section className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <h3 className="font-bold text-amber-400 mb-1">💬 "그건 반칙이잖아!" (항의하기)</h3>
                <p>
                  AI가 반칙을 쓸 때 오른쪽 패널의 항의 버튼을 누르면, AI가 시치미를 떼며 냉정하고 진지한 논리로 반칙을 정당화합니다.
                </p>
              </section>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowHelp(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-2 rounded-xl transition-all"
              >
                이해했습니다
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
