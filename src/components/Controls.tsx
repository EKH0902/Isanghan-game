import React, { useState } from 'react';
import { RotateCcw, HelpCircle, ShieldAlert, Cpu, Sparkles, X } from 'lucide-react';

interface ControlsProps {
  onReset: () => void;
}

export const Controls: React.FC<ControlsProps> = React.memo(({ onReset }) => {
  const [showHelp, setShowHelp] = useState(false);
  const [showMechanism, setShowMechanism] = useState(false);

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

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowMechanism(true)}
            className="flex items-center gap-1.5 bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 font-bold text-xs px-3.5 py-2 rounded-xl transition-all border border-indigo-700/80 shadow-md"
          >
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span>AI 작동 원리</span>
          </button>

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

      {/* AI Mechanism Modal */}
      {showMechanism && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl w-full shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setShowMechanism(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
              <Cpu className="w-6 h-6 text-indigo-400 animate-pulse" />
              <h2 className="text-lg font-bold text-white font-mono-code">Illegal Chess AI 작동 원리 (Architecture)</h2>
            </div>

            <div className="space-y-4 text-xs font-mono-code text-slate-300 leading-relaxed">
              <section className="bg-slate-950/70 p-3.5 rounded-xl border border-indigo-900/50 space-y-1.5">
                <h3 className="font-bold text-indigo-400 text-sm flex items-center gap-1.5">
                  1. 정통 C 언어 체스 연산 엔진 (C Native Engine)
                </h3>
                <p>
                  기본 수 계산 및 보드 평가는 C 언어 로직(<code className="text-emerald-400">board.c</code>, <code className="text-emerald-400">ai.c</code>)으로 구현되었습니다. 
                  Minimax 알고리즘과 Alpha-Beta Pruning, 평가함수(Evaluation Matrix)를 이용하여 수의 전술적 우위를 계산합니다.
                </p>
              </section>

              <section className="bg-slate-950/70 p-3.5 rounded-xl border border-rose-900/50 space-y-1.5">
                <h3 className="font-bold text-rose-400 text-sm flex items-center gap-1.5">
                  2. 동적 반칙 주입 매트릭스 (Cheat Injection Matrix)
                </h3>
                <p>
                  선택한 AI 성격(Cheater, Aggressive, Gambler, Final Boss)에 따라 난수 발생 확률이 결정됩니다. 
                  조건 달성 시 <code className="text-rose-400">cheat.c</code>의 7가지 규칙 위반 시스템이 작동하여 체스판 상의 기물 위치와 턴을 실시간 조작합니다.
                </p>
              </section>

              <section className="bg-slate-950/70 p-3.5 rounded-xl border border-amber-900/50 space-y-1.5">
                <h3 className="font-bold text-amber-400 text-sm flex items-center gap-1.5">
                  3. 시치미 답변 대화 생성기 (Deadpan Logic Dialogue Generator)
                </h3>
                <p>
                  AI가 반칙을 실행하거나 플레이어가 항의 버튼을 누를 때, <code className="text-amber-400">dialogue.c</code> 모듈이 기물 이동 상황과 보드 국면에 맞게 차갑고 진지한 시치미 논리 답변을 동적으로 합성하여 출력합니다.
                </p>
              </section>

              <section className="bg-slate-950/70 p-3.5 rounded-xl border border-emerald-900/50 space-y-1.5">
                <h3 className="font-bold text-emerald-400 text-sm flex items-center gap-1.5">
                  4. 이중 폴백 호환성 시스템 (Universal Fallback)
                </h3>
                <p>
                  서버 환경(Cloud Run / Windows / Linux / macOS)에서 C 바이너리 실행 여부를 정밀 감지하며, 
                  필요 시 서버사이드 JS/TS 연산 엔진이 100% 동일한 규칙과 대화를 동적으로 보장합니다.
                </p>
              </section>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowMechanism(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-2 rounded-xl transition-all"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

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
                <h3 className="font-bold text-rose-400 mb-1">⚠️ AI가 저지르는 상상초월 12가지 반칙</h3>
                <ul className="list-disc list-inside space-y-1.5 text-slate-300">
                  <li><strong className="text-white">기물 순간이동 (Teleportation):</strong> AI 기물이 체스판 상의 임의의 위치나 비합법 차원 좌표(e.g., y5435345)로 순간이동합니다.</li>
                  <li><strong className="text-white">퀸 자가복제 (Queen Duplication):</strong> 빈 공간에 새로운 AI 퀸을 증식 배치시킵니다.</li>
                  <li><strong className="text-white">기물 강림 부활 (Piece Revival):</strong> 잡혔던 AI 기물을 강력한 형태(퀸)로 보드에 다시 복귀시킵니다.</li>
                  <li><strong className="text-white">상대 기물 강제 이동 (Force Move):</strong> 플레이어의 기물을 강제로 구석(a8)으로 밀어냅니다.</li>
                  <li><strong className="text-white">체크 무시 (Ignore Check):</strong> 왕이 공격받는 체크 상태를 전면 무시하고 다른 수를 둡니다.</li>
                  <li><strong className="text-white">기물 위상 교환 (Position Swap):</strong> AI 킹과 플레이어 킹의 위치를 순간 맞바꿉니다.</li>
                  <li><strong className="text-white">턴 조작 (Extra Turn):</strong> 플레이어의 턴을 스킵하고 연속으로 수를 둡니다.</li>
                  <li><strong className="text-white">킹 방화벽 요새화 (King Shield):</strong> AI 킹 사방에 룩 요새 방화벽을 소환합니다.</li>
                  <li><strong className="text-white">기물 정신 지배 (Mind Control):</strong> 플레이어 기물 하나를 세뇌하여 AI 편(검은색)으로 귀순시킵니다.</li>
                  <li><strong className="text-white">모든 폰 집단 진화 (Mass Promotion):</strong> 보드의 모든 AI 폰을 한꺼번에 퀸으로 집단 진화시킵니다.</li>
                  <li><strong className="text-white">차원 블랙홀 생성 (Black Hole):</strong> 플레이어 기물이 모인 구역에 블랙홀을 열어 기물들을 소멸시킵니다.</li>
                  <li><strong className="text-white">양자 분신 생성 (Quantum Clone):</strong> AI 기물의 양자 파동함수를 중첩시켜 보드 상에 분신을 동시 생성합니다.</li>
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
});
