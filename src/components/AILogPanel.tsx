import React from 'react';
import { AILevel, AIPersonality } from '../types';
import { Terminal, ShieldAlert, Cpu, AlertTriangle, RefreshCw, MessageSquare } from 'lucide-react';

interface AILogPanelProps {
  dialogue: string;
  logMsg: string;
  cheatProb: number;
  aiLevel: AILevel;
  aiPersonality: AIPersonality;
  onChangeLevel: (level: AILevel) => void;
  onChangePersonality: (p: AIPersonality) => void;
  isEngineThinking: boolean;
  onRecompileCEngine: () => void;
  cEngineStatus: boolean;
}

const PERSONALITY_NAMES: Record<AIPersonality, { name: string; desc: string; color: string }> = {
  [AIPersonality.HONEST]: { name: '정직한 AI (Honest) [초보자 추천]', desc: '반칙 확률 매우 낮음 (5%)', color: 'text-emerald-400' },
  [AIPersonality.CHEATER]: { name: '사기꾼 AI (Cheater)', desc: '반칙을 빈번하게 사용 (40%~80%)', color: 'text-rose-400 font-bold' },
  [AIPersonality.AGGRESSIVE]: { name: '공격적인 AI (Aggressive)', desc: '킹 공격 위주 반칙 선호 (25%)', color: 'text-amber-400' },
  [AIPersonality.GAMBLER]: { name: '도박형 AI (Gambler)', desc: '위험하고 돌발적인 반칙 사용 (30%)', color: 'text-purple-400' },
  [AIPersonality.FINAL_BOSS]: { name: '최종 보스 AI (Final Boss)', desc: '패배 직전 무조건 극강 반칙 (35%~90%)', color: 'text-rose-500 font-black' },
};

export const AILogPanel: React.FC<AILogPanelProps> = React.memo(({
  dialogue,
  logMsg,
  cheatProb,
  aiLevel,
  aiPersonality,
  onChangeLevel,
  onChangePersonality,
  isEngineThinking,
  onRecompileCEngine,
  cEngineStatus,
}) => {
  return (
    <div className="flex flex-col gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl backdrop-blur-md">
      {/* Header with C Engine Badge */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-indigo-400 animate-pulse" />
          <h2 className="text-base font-bold text-slate-100 font-mono-code tracking-tight">C AI 로그 및 제어</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 text-[11px] font-mono-code px-2.5 py-0.5 rounded-full border ${cEngineStatus ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800' : 'bg-rose-950/80 text-rose-400 border-rose-800'}`}>
            <span className={`w-2 h-2 rounded-full ${cEngineStatus ? 'bg-emerald-400 animate-ping' : 'bg-rose-500'}`}></span>
            {cEngineStatus ? 'C 엔진 작동 중' : '엔진 대체 작동'}
          </span>
          <button
            onClick={onRecompileCEngine}
            title="C 엔진 재컴파일 (make clean && make)"
            className="p-1.5 text-slate-400 hover:text-indigo-400 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Serious AI Dialogue Display (ChatGPT-Style Deadpan Logic Output) */}
      <div className="relative bg-slate-950/90 border-2 border-indigo-900/80 rounded-xl p-4 shadow-inner">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono-code text-indigo-400 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            AI 논리 출력 (진지한 시치미 답변)
          </span>
          <span className="text-[10px] font-mono-code text-slate-500">시스템 응답</span>
        </div>

        <p className="text-sm font-mono-code text-slate-100 leading-relaxed italic bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
          "{dialogue || '저는 정상적인 체스를 두고 있습니다.'}"
        </p>
      </div>

      {/* Recent System Log */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 font-mono-code text-xs">
        <div className="text-slate-400 text-[11px] mb-1 flex items-center gap-1">
          <Terminal className="w-3 h-3 text-emerald-400" />
          <span>최신 진행 로그:</span>
        </div>
        <div className="text-slate-200 font-medium truncate">
          {isEngineThinking ? (
            <span className="text-yellow-400 animate-pulse">AI 연산 엔진이 국면 및 수를 연산하는 중입니다...</span>
          ) : (
            logMsg
          )}
        </div>
      </div>

      {/* AI Settings Section */}
      <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
          <span className="font-bold text-slate-300 font-mono-code">AI 파라미터 설정</span>
          <div className="flex items-center gap-1 font-mono-code text-rose-400 font-bold bg-rose-950/60 px-2 py-0.5 rounded border border-rose-900/60">
            <AlertTriangle className="w-3 h-3" />
            <span>반칙 확률: {(cheatProb * 100).toFixed(1)}%</span>
          </div>
        </div>

        {/* Personality Selector */}
        <div>
          <label className="block text-[11px] font-mono-code text-slate-400 mb-1">AI 성격 (Personality):</label>
          <select
            id="select-ai-personality"
            value={aiPersonality}
            onChange={e => onChangePersonality(Number(e.target.value) as AIPersonality)}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono-code"
          >
            {Object.entries(PERSONALITY_NAMES).map(([key, val]) => (
              <option key={key} value={key}>
                {val.name} - {val.desc}
              </option>
            ))}
          </select>
        </div>

        {/* AI Level Selector */}
        <div>
          <label className="block text-[11px] font-mono-code text-slate-400 mb-1">AI 난이도 (Difficulty Level):</label>
          <select
            id="select-ai-level"
            value={aiLevel}
            onChange={e => onChangeLevel(Number(e.target.value) as AILevel)}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono-code"
          >
            <option value={AILevel.UGAMIN}>변종우가민 난이도 (매우쉬움)</option>
            <option value={AILevel.NORMAL}>보통 (Normal)</option>
            <option value={AILevel.HARD}>어려움 (Hard)</option>
            <option value={AILevel.VERY_HARD}>매우어려움 (Very Hard)</option>
          </select>
        </div>
      </div>
    </div>
  );
});
