import React, { useState } from 'react';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  HeartHandshake,
  Info,
  Shield,
  Terminal,
  Wind,
} from 'lucide-react';
import { getRiskStyle } from './AnalysisCard';
import {
  GuidedBreathingWidget,
  resolveBreathingReason,
} from './GuidedBreathingWidget';
import type { TranslationBundle } from '../i18n/translations';
import type { ChatMessage } from '../types/spera';

interface ThreatAnalysisViewProps {
  t: TranslationBundle;
  inspectedMessage: ChatMessage | null;
  onGoToAssistant: () => void;
  onSaveReport: (msg: ChatMessage) => void;
  isSaved: boolean;
}

export const ThreatAnalysisView: React.FC<ThreatAnalysisViewProps> = ({
  t,
  inspectedMessage,
  onGoToAssistant,
  onSaveReport,
  isSaved,
}) => {
  const [showBreathing, setShowBreathing] = useState(false);
  const s = inspectedMessage?.structured;

  if (!inspectedMessage || !s) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center">
          <Shield className="w-6 h-6" />
        </div>
        <h2 className="font-display text-xl font-semibold text-[#101426]">
          {t.analysis.noAnalysisYetTitle}
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          {t.analysis.noAnalysisYetDesc}
        </p>
        <button
          type="button"
          onClick={onGoToAssistant}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101426] text-white text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <span>{t.analysis.goToAssistant}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const riskStyle = getRiskStyle(s.riskLevel);
  const riskMeta = t.analysis.riskLabels[s.riskLevel];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Header & Risk Classification Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-500">
              {t.nav.analysis} · {s.reportTitle}
            </div>
            <h2 className="font-display text-xl font-semibold text-[#101426]">{s.overallStatus}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(s.riskLevel === 'HIGH' ||
              s.riskLevel === 'CRITICAL' ||
              s.calmModeTriggered ||
              resolveBreathingReason(inspectedMessage) !== null) && (
              <button
                type="button"
                onClick={() => setShowBreathing((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#64C8B5]/60 bg-[#64C8B5]/10 text-xs font-medium text-[#0F5347] hover:bg-[#64C8B5]/20 transition-colors"
              >
                <Wind className="w-3.5 h-3.5" />
                <span>{t.breathing.openBreathing}</span>
              </button>
            )}
            {s.riskLevel !== 'NONE' && (
              <button
                type="button"
                onClick={() => onSaveReport(inspectedMessage)}
                disabled={isSaved}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-[#101426] hover:bg-[#F5F6FA] disabled:opacity-60 transition-colors"
              >
                {isSaved ? t.analysis.saved : t.analysis.saveReport}
              </button>
            )}
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${riskStyle.bg} ${riskStyle.border} ${riskStyle.text}`}
        >
          {riskStyle.icon}
          <span>{riskMeta.label}</span>
          <span aria-hidden="true">·</span>
          <span className="font-normal">{riskMeta.summary}</span>
        </div>

        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>{t.analysis.evidenceOnlyNote}</span>
        </p>

        {s.calmModeTriggered && (
          <div className="rounded-xl bg-[#64C8B5]/12 border border-[#64C8B5]/50 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5347]">
              <HeartHandshake className="w-4 h-4" />
              <span>{t.analysis.calmBannerTitle}</span>
            </div>
            <p className="text-sm text-[#101426] leading-relaxed">
              {s.calmDeescalationMessage || t.analysis.calmDefaultMessage}
            </p>
          </div>
        )}
        {showBreathing && (
          <GuidedBreathingWidget
            t={t}
            reason={resolveBreathingReason(inspectedMessage) ?? 'manual'}
            autoStart
            onDismiss={() => setShowBreathing(false)}
          />
        )}
      </div>

      {/* 2-Column Evidence & Protective Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-[#101426]">
            {t.analysis.whySuspicious}
          </h3>
          {s.whySuspicious.length === 0 ? (
            <p className="text-xs text-slate-500">—</p>
          ) : (
            <ul className="space-y-2">
              {s.whySuspicious.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#A78BFA] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-[#101426]">
            {t.analysis.recommendedActions}
          </h3>
          <ol className="space-y-2.5">
            {s.recommendedActions.map((action, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-[#101426] leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <span>{action}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Psychological Manipulation Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-[#6D28D9]" />
          <h3 className="font-display text-base font-semibold text-[#101426]">
            {t.analysis.psychologicalTitle}
          </h3>
        </div>
        {s.manipulationTechniques.length === 0 ? (
          <p className="text-sm text-slate-500">
            No clear psychological manipulation techniques were identified in the submitted text.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {s.manipulationTechniques.map((m, idx) => (
              <div key={idx} className="rounded-xl bg-[#F5F6FA] border border-slate-200/80 p-4 space-y-2">
                <div className="text-sm font-semibold text-[#101426]">{m.technique}</div>
                <div className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold">{t.analysis.observedIndicator}: </span>
                  {m.observedIndicator}
                </div>
                <div className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold">{t.analysis.psychologicalEffect}: </span>
                  {m.psychologicalEffect}
                </div>
                <div className="text-xs text-[#0F5347] leading-relaxed">
                  <span className="font-semibold">{t.analysis.safeVerification}: </span>
                  {m.safeVerification}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Technical Indicators & Uncertainty */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#101426]" />
          <h3 className="font-display text-base font-semibold text-[#101426]">
            {t.analysis.technicalTitle}
          </h3>
        </div>
        {(inspectedMessage.localUrlFindings?.length ?? 0) > 0 && (
          <div className="rounded-xl bg-[#EDE9FE]/40 border border-[#A78BFA]/30 p-3.5 space-y-1.5">
            {inspectedMessage.localUrlFindings?.map((f, idx) => (
              <div key={idx} className="text-xs text-[#101426] font-mono">
                • {f}
              </div>
            ))}
          </div>
        )}
        {s.technicalIndicators.length === 0 ? (
          <p className="text-sm text-slate-500">
            No additional technical indicators were observable from the provided input.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {s.technicalIndicators.map((tech, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#101426]">{tech.indicator}</span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {tech.status === 'observed' ? 'Observed' : 'Needs verification'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{tech.detail}</p>
              </div>
            ))}
          </div>
        )}

        {s.uncertaintyNote && (
          <div className="rounded-xl bg-[#F5F6FA] border border-slate-200 p-4 text-xs text-slate-600 leading-relaxed">
            <strong className="text-[#101426]">{t.analysis.uncertaintyTitle}: </strong>
            {s.uncertaintyNote}
          </div>
        )}
      </div>
    </div>
  );
};
