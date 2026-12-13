import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Wind,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { ChatMessage } from '../types/spera';

export type BreathingReason = 'critical' | 'high_stress' | 'calm_advisor' | 'manual';
export type BreathingPatternId = 'extended_exhale' | 'box_pause';

interface BreathingPhaseSpec {
  key: 'inhale' | 'hold' | 'exhale' | 'rest';
  durationMs: number;
  targetScale: number;
}

const PATTERN_PHASES: Record<BreathingPatternId, BreathingPhaseSpec[]> = {
  extended_exhale: [
    { key: 'inhale', durationMs: 4000, targetScale: 1.0 },
    { key: 'hold', durationMs: 4000, targetScale: 1.0 },
    { key: 'exhale', durationMs: 6000, targetScale: 0.62 },
  ],
  box_pause: [
    { key: 'inhale', durationMs: 4000, targetScale: 1.0 },
    { key: 'hold', durationMs: 4000, targetScale: 1.0 },
    { key: 'exhale', durationMs: 4000, targetScale: 0.62 },
    { key: 'rest', durationMs: 4000, targetScale: 0.62 },
  ],
};

const TOTAL_CYCLES = 3;
const TICK_MS = 50;

export function resolveBreathingReason(
  msg: ChatMessage,
  extraHighStress = false
): Exclude<BreathingReason, 'manual'> | null {
  if (msg.mode === 'universal') return null;

  const risk = msg.structured?.riskLevel || msg.riskLevel || 'NONE';
  const calm = Boolean(msg.calmModeTriggered || msg.structured?.calmModeTriggered);
  const stressSignal = Boolean(msg.highStressDetected || extraHighStress);
  const manipulationCount = msg.structured?.manipulationTechniques?.length ?? 0;

  if (risk === 'CRITICAL') return 'critical';
  if (calm) return 'calm_advisor';

  const combinedSummary = [
    msg.structured?.overallStatus ?? '',
    ...(msg.structured?.whySuspicious ?? []),
    ...(msg.structured?.manipulationTechniques.map((m) => m.technique) ?? []),
    msg.markdown ?? '',
  ]
    .join(' ')
    .toLowerCase();

  const hasStressSocialEngineeringCue =
    stressSignal ||
    manipulationCount > 0 ||
    /\b(urgency|fear|panic|phishing|smishing|vishing|impersonation|scam|coercion|extortion|threat)\b/.test(
      combinedSummary
    ) ||
    /(فوری|فوریت|فیشینگ|ترس|مهندسی اجتماعی|تهدید|جعل|کلاهبرداری)/.test(combinedSummary);

  if (risk === 'HIGH' && hasStressSocialEngineeringCue) {
    return 'high_stress';
  }

  if (risk === 'SUSPICIOUS' && stressSignal && manipulationCount >= 2) {
    return 'high_stress';
  }

  return null;
}

interface GuidedBreathingWidgetProps {
  t: TranslationBundle;
  reason?: BreathingReason;
  autoStart?: boolean;
  onDismiss?: () => void;
}

export const GuidedBreathingWidget: React.FC<GuidedBreathingWidgetProps> = ({
  t,
  reason = 'high_stress',
  autoStart = true,
  onDismiss,
}) => {
  const [pattern, setPattern] = useState<BreathingPatternId>('extended_exhale');
  const [isRunning, setIsRunning] = useState<boolean>(autoStart);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [cycleIndex, setCycleIndex] = useState<number>(0);
  const [phaseIndex, setPhaseIndex] = useState<number>(0);
  const [phaseElapsedMs, setPhaseElapsedMs] = useState<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  const phases = PATTERN_PHASES[pattern];
  const currentPhase = phases[phaseIndex] ?? phases[0];

  // Keep refs synchronized for stable interval progression
  const stateRef = useRef({
    cycleIndex,
    phaseIndex,
    phaseElapsedMs,
    phases,
  });
  stateRef.current = { cycleIndex, phaseIndex, phaseElapsedMs, phases };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (ev: MediaQueryListEvent) => setPrefersReducedMotion(ev.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!isRunning || isCompleted) return;

    const id = window.setInterval(() => {
      const snap = stateRef.current;
      const activePhase = snap.phases[snap.phaseIndex] ?? snap.phases[0];
      const nextElapsed = snap.phaseElapsedMs + TICK_MS;

      if (nextElapsed < activePhase.durationMs) {
        setPhaseElapsedMs(nextElapsed);
        return;
      }

      const nextPhaseIdx = snap.phaseIndex + 1;
      if (nextPhaseIdx < snap.phases.length) {
        setPhaseIndex(nextPhaseIdx);
        setPhaseElapsedMs(0);
        return;
      }

      const nextCycleIdx = snap.cycleIndex + 1;
      if (nextCycleIdx < TOTAL_CYCLES) {
        setCycleIndex(nextCycleIdx);
        setPhaseIndex(0);
        setPhaseElapsedMs(0);
        return;
      }

      // Finished all cycles
      setIsRunning(false);
      setIsCompleted(true);
      setPhaseElapsedMs(activePhase.durationMs);
    }, TICK_MS);

    return () => window.clearInterval(id);
  }, [isRunning, isCompleted]);

  const handleSelectPattern = (nextPattern: BreathingPatternId) => {
    setPattern(nextPattern);
    setCycleIndex(0);
    setPhaseIndex(0);
    setPhaseElapsedMs(0);
    setIsCompleted(false);
    setIsRunning(true);
  };

  const handleRestart = () => {
    setCycleIndex(0);
    setPhaseIndex(0);
    setPhaseElapsedMs(0);
    setIsCompleted(false);
    setIsRunning(true);
  };

  const noticeText = useMemo(() => {
    if (reason === 'critical') return t.breathing.autoNoticeCritical;
    if (reason === 'calm_advisor') return t.breathing.autoNoticeCalm;
    if (reason === 'manual') return t.breathing.manualNotice;
    return t.breathing.autoNoticeHighStress;
  }, [reason, t]);

  const phaseFraction = Math.min(1, Math.max(0, phaseElapsedMs / currentPhase.durationMs));
  const secondsRemaining = Math.max(
    1,
    Math.ceil((currentPhase.durationMs - phaseElapsedMs) / 1000)
  );

  // Smooth interpolation for orb scale
  const currentScale = useMemo(() => {
    if (isCompleted) return 0.78;
    if (!isRunning && phaseElapsedMs === 0 && cycleIndex === 0 && phaseIndex === 0) {
      return 0.62;
    }
    if (currentPhase.key === 'inhale') {
      // Ease-in-out from 0.62 -> 1.0
      const eased = 0.5 - Math.cos(phaseFraction * Math.PI) / 2;
      return 0.62 + eased * (1.0 - 0.62);
    }
    if (currentPhase.key === 'exhale') {
      // Ease-in-out from 1.0 -> 0.62
      const eased = 0.5 - Math.cos(phaseFraction * Math.PI) / 2;
      return 1.0 - eased * (1.0 - 0.62);
    }
    return currentPhase.targetScale;
  }, [isCompleted, isRunning, phaseElapsedMs, cycleIndex, phaseIndex, currentPhase, phaseFraction]);

  // SVG outer progress ring across all 3 cycles
  const totalSessionDurationMs =
    phases.reduce((acc, p) => acc + p.durationMs, 0) * TOTAL_CYCLES;
  const elapsedBeforeCycleMs =
    cycleIndex * phases.reduce((acc, p) => acc + p.durationMs, 0);
  const elapsedBeforePhaseMs = phases
    .slice(0, phaseIndex)
    .reduce((acc, p) => acc + p.durationMs, 0);
  const totalElapsedMs = isCompleted
    ? totalSessionDurationMs
    : elapsedBeforeCycleMs + elapsedBeforePhaseMs + phaseElapsedMs;
  const totalProgress = Math.min(1, Math.max(0, totalElapsedMs / totalSessionDurationMs));

  const ringRadius = 68;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - totalProgress);

  const phaseLabel = isCompleted
    ? t.breathing.completedTitle
    : !isRunning && totalElapsedMs === 0
    ? t.breathing.phases.ready
    : t.breathing.phases[currentPhase.key];

  return (
    <section
      aria-label={t.breathing.title}
      className="rounded-2xl bg-[#F5F6FA] border border-[#64C8B5]/60 p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F5347]">
            <Wind className="w-4 h-4 shrink-0" />
            <span>{t.breathing.title}</span>
          </div>
          <p className="text-xs sm:text-sm text-[#101426] leading-relaxed">{noticeText}</p>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.breathing.dismissToActions}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Main interactive pacing workspace */}
      <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-5 items-center bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5">
        {/* Visual Pacing Ring & Orb */}
        <div className="relative w-40 h-40 mx-auto flex items-center justify-center shrink-0">
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="80"
              cy="80"
              r={ringRadius}
              fill="none"
              stroke="#EDE9FE"
              strokeWidth="6"
            />
            <circle
              cx="80"
              cy="80"
              r={ringRadius}
              fill="none"
              stroke="#64C8B5"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>

          {/* Expanding / Contracting Breathing Orb */}
          <div
            className="absolute inset-4 rounded-full flex items-center justify-center pointer-events-none"
            style={{
              transform: prefersReducedMotion ? 'scale(0.88)' : `scale(${currentScale})`,
              background:
                currentPhase.key === 'exhale' || isCompleted
                  ? 'radial-gradient(circle, rgba(100,200,181,0.34) 0%, rgba(237,233,254,0.65) 100%)'
                  : 'radial-gradient(circle, rgba(167,139,250,0.32) 0%, rgba(100,200,181,0.28) 100%)',
              border: '1px solid rgba(100, 200, 181, 0.55)',
            }}
          />

          <div className="relative z-10 text-center px-3">
            {isCompleted ? (
              <CheckCircle2 className="w-8 h-8 text-[#0F766E] mx-auto" />
            ) : (
              <div className="font-mono tabular-nums text-2xl font-semibold text-[#101426]">
                {secondsRemaining}s
              </div>
            )}
          </div>
        </div>

        {/* Guidance, Cadence Selector & Controls */}
        <div className="space-y-4 min-w-0">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                aria-live="polite"
                className="font-display text-base sm:text-lg font-semibold text-[#101426]"
              >
                {phaseLabel}
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {t.breathing.cycleLabel} {Math.min(cycleIndex + 1, TOTAL_CYCLES)} {t.breathing.ofLabel} {TOTAL_CYCLES}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {isCompleted ? t.breathing.completedBody : t.breathing.whyItHelps}
            </p>
          </div>

          {/* Cadence Segmented Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#F5F6FA] p-1 rounded-xl w-fit">
            {(['extended_exhale', 'box_pause'] as BreathingPatternId[]).map((pid) => {
              const active = pattern === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => handleSelectPattern(pid)}
                  title={t.breathing.patterns[pid].subtitle}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#101426] shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-[#101426]'
                  }`}
                >
                  {t.breathing.patterns[pid].label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500">
            {t.breathing.patterns[pattern].subtitle}
          </p>

          {/* Interactive Controls */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {isCompleted ? (
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101426] text-white text-xs font-medium hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.breathing.practiceAgain}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101426] text-white text-xs font-medium hover:bg-slate-800 transition-colors"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>{t.breathing.pause}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        {totalElapsedMs > 0 ? t.breathing.resume : t.breathing.start}
                      </span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.breathing.restart}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
