import React, { useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  HeartHandshake,
  Info,
  PhoneOff,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  ThumbsDown,
  ThumbsUp,
  Wind,
} from 'lucide-react';
import {
  GuidedBreathingWidget,
  resolveBreathingReason,
} from './GuidedBreathingWidget';
import { getStage1RiskLabel } from '../i18n/translations';
import type { TranslationBundle } from '../i18n/translations';
import type { ChatMessage, RiskLevel } from '../types/spera';

interface AnalysisCardProps {
  t: TranslationBundle;
  message: ChatMessage;
  isSaved: boolean;
  onSaveReport: (msg: ChatMessage) => void;
  onInspectInAnalysis: (msg: ChatMessage) => void;
  onFeedback: (messageId: string, rating: 'helpful' | 'needs_improvement') => void;
  breathingActive?: boolean;
  onOpenBreathing?: (messageId: string) => void;
  onDismissBreathing?: (messageId: string) => void;
}

export function getRiskStyle(risk: RiskLevel) {
  switch (risk) {
    case 'LOW':
      return {
        bg: 'bg-teal-50',
        border: 'border-[#64C8B5]/60',
        text: 'text-[#0F5347]',
        badgeAnim: '',
        icon: <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />,
      };
    case 'SUSPICIOUS':
      return {
        bg: 'bg-amber-50',
        border: 'border-[#F4B860]',
        text: 'text-[#78350F]',
        badgeAnim: '',
        icon: <ShieldQuestion className="w-4 h-4 text-[#B45309] shrink-0" />,
      };
    case 'HIGH':
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-300',
        text: 'text-[#9A3412]',
        badgeAnim: 'spera-risk-badge-high',
        icon: <AlertCircle className="w-4 h-4 text-[#C2410C] shrink-0 spera-risk-icon-pulse" />,
      };
    case 'CRITICAL':
      return {
        bg: 'bg-rose-50',
        border: 'border-[#E66B73]',
        text: 'text-[#881337]',
        badgeAnim: 'spera-risk-badge-critical',
        icon: <ShieldAlert className="w-4 h-4 text-[#BE123C] shrink-0 spera-risk-icon-pulse" />,
      };
    default:
      return {
        bg: 'bg-[#EDE9FE]/55',
        border: 'border-[#A78BFA]/45',
        text: 'text-[#101426]',
        badgeAnim: '',
        icon: <Info className="w-4 h-4 text-[#6D28D9] shrink-0" />,
      };
  }
}

export function buildStage1PlainCopyText(riskLabel: { label: string }, structured: NonNullable<ChatMessage['structured']>, labels: { uncertaintyTitle: string; whySuspicious: string; recommendedActions: string }): string {
  const evidence = structured.whySuspicious ?? [];
  const actions = structured.recommendedActions ?? [];
  const limitations = structured.stage1Limitations || structured.uncertaintyNote || '';
  return [
    `[${riskLabel.label}] ${structured.stage1Explanation || structured.overallStatus || ''}`,
    ...(evidence.length ? ['', `${labels.whySuspicious}:`, ...evidence.map((item) => `- ${item}`)] : []),
    ...(actions.length ? ['', `${labels.recommendedActions}:`, ...actions.map((item, index) => `${index + 1}. ${item}`)] : []),
    ...(limitations ? ['', `${labels.uncertaintyTitle}: ${limitations}`] : []),
  ].join('\n');
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({
  t,
  message,
  isSaved,
  onSaveReport,
  onInspectInAnalysis,
  onFeedback,
  breathingActive = false,
  onOpenBreathing,
  onDismissBreathing,
}) => {
  const [techExpanded, setTechExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const s = message.structured;
  const risk: RiskLevel = s?.riskLevel || message.riskLevel || 'NONE';
  const isStage1 = s?.responseStage === 'STAGE_1';
  const language = t.analysis.riskLabels.CRITICAL.label === 'بحرانی' ? 'fa' : 'en';
  const riskMeta = isStage1 ? getStage1RiskLabel(risk, language) : t.analysis.riskLabels[risk];
  const riskStyle = getRiskStyle(risk);
  const autoBreathingReason = resolveBreathingReason(
    message,
    Boolean(message.highStressDetected)
  );
  const canShowBreathingOption =
    Boolean(onOpenBreathing) &&
    !breathingActive &&
    (autoBreathingReason !== null || risk === 'HIGH' || risk === 'CRITICAL');

  const buildPlainCopyText = () => {
    if (isStage1 && s) return buildStage1PlainCopyText(getStage1RiskLabel(risk, language), s, { uncertaintyTitle: t.analysis.uncertaintyTitle, whySuspicious: t.analysis.whySuspicious, recommendedActions: t.analysis.recommendedActions });
    if (message.markdown) return message.markdown;
    if (!s) return message.content;
    const lines = [
      `[${riskMeta.label}] ${s.overallStatus}`,
      '',
      `${t.analysis.whySuspicious}:`,
      ...s.whySuspicious.map((p) => `- ${p}`),
      '',
      `${t.analysis.recommendedActions}:`,
      ...s.recommendedActions.map((a, idx) => `${idx + 1}. ${a}`),
      ...(s.preventionAndPreparedness && s.preventionAndPreparedness.length > 0
        ? [
            '',
            `${t.analysis.preventionTitle}:`,
            ...s.preventionAndPreparedness.map((p) => `- ${p}`),
          ]
        : []),
      ...(s.regionalContextNote ? ['', `${t.analysis.regionalContextTitle}: ${s.regionalContextNote}`] : []),
      '',
      `${t.analysis.uncertaintyTitle}: ${s.uncertaintyNote}`,
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainCopyText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  if (isStage1 && s) {
    const evidence = s.whySuspicious ?? [];
    const actions = s.recommendedActions ?? [];
    const limitations = s.stage1Limitations || s.uncertaintyNote || '';
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold ${riskStyle.bg} ${riskStyle.border} ${riskStyle.text} ${riskStyle.badgeAnim}`}>{riskStyle.icon}<span>{riskMeta.label}</span><span aria-hidden="true">·</span><span className="font-normal">{riskMeta.summary}</span></div>
        <p className="text-sm sm:text-[15px] text-[#101426] leading-relaxed font-medium">{s.stage1Explanation || s.overallStatus || ''}</p>
        {evidence.length > 0 && <section className="space-y-2"><h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.analysis.whySuspicious}</h4><ul className="space-y-1.5">{evidence.map((item, idx) => <li key={idx} className="text-sm text-[#101426] leading-relaxed">• {item}</li>)}</ul></section>}
        {actions.length > 0 && <section className="rounded-xl bg-[#F5F6FA] p-4 space-y-2.5 border border-slate-200/70"><h4 className="text-xs font-semibold text-[#101426] uppercase tracking-wider">{t.analysis.recommendedActions}</h4><ol className="space-y-2">{actions.map((action, idx) => <li key={idx} className="flex items-start gap-2.5 text-sm text-[#101426] leading-relaxed"><span className="w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-mono font-semibold flex items-center justify-center shrink-0">{idx + 1}</span><span>{action}</span></li>)}</ol></section>}
        {limitations && <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200/70 rounded-xl px-3.5 py-2.5 leading-relaxed"><span className="font-semibold">{t.analysis.uncertaintyTitle}: </span>{limitations}</div>}
        <button type="button" onClick={handleCopy} className="self-start inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50">{copied ? t.analysis.copied : t.analysis.copyResponse}</button>
      </div>
    );
  }
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5">
      {/* Calm Advisor Mode Banner */}
      {(message.calmModeTriggered || s?.calmModeTriggered) && (
        <div className="rounded-xl bg-[#64C8B5]/12 border border-[#64C8B5]/50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F5347]">
            <HeartHandshake className="w-4 h-4 shrink-0" />
            <span>{t.analysis.calmBannerTitle}</span>
          </div>
          <p className="text-sm text-[#101426] leading-relaxed">
            {s?.calmDeescalationMessage || t.analysis.calmDefaultMessage}
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">{t.analysis.calmTrustedSupport}</p>
        </div>
      )}

      {/* Interactive Guided Breathing Widget (Auto-triggered on critical/high-stress threats or opened manually) */}
      {breathingActive && (
        <GuidedBreathingWidget
          t={t}
          reason={autoBreathingReason ?? 'manual'}
          autoStart
          onDismiss={onDismissBreathing ? () => onDismissBreathing(message.id) : undefined}
        />
      )}

      {/* Voice & Call Threat Alert (Vishing / Audio Manipulation) */}
      {message.voiceCallThreatDetected && message.mode !== 'universal' && (
        <div className="rounded-xl bg-amber-50/75 border border-[#F4B860] p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#78350F]">
            <PhoneOff className="w-4 h-4 text-[#B45309] shrink-0" />
            <span>{t.voiceCallAlert.title}</span>
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#101426] leading-relaxed">
            {t.voiceCallAlert.points.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#B45309] shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Overall Status & Risk Classification */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold ${riskStyle.bg} ${riskStyle.border} ${riskStyle.text} ${riskStyle.badgeAnim}`}
          >
            {riskStyle.icon}
            <span>{riskMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-normal">{riskMeta.summary}</span>
          </div>
          {message.modelUsed && (
            <span className="text-[11px] font-mono text-slate-400">
              {message.mode === 'deep_thinking'
                ? 'Deep Reasoning'
                : message.mode === 'fast_triage'
                ? 'Fast Triage'
                : message.mode === 'threat_intel'
                ? 'Web Grounded'
                : message.mode === 'siem_defense'
                ? 'SIEM & Log Defense'
                : message.mode === 'universal'
                ? 'General Copilot'
                : 'Mana Guard Analysis'}
            </span>
          )}
        </div>

        <p className="text-sm sm:text-[15px] text-[#101426] leading-relaxed font-medium">
          {s ? (isStage1 ? s.stage1Explanation || s.overallStatus : s.overallStatus) : ''}
        </p>
        {isStage1 && s?.stage1Limitations && <p className="text-xs text-slate-500 leading-relaxed">{s.stage1Limitations}</p>}
      </div>

      {/* Document Summary if file attached */}
      {s?.documentSummary && (
        <div className="rounded-xl bg-[#F5F6FA] border border-slate-200/80 p-3.5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#101426]">
            <FileText className="w-3.5 h-3.5 text-[#6D28D9]" />
            <span>{t.analysis.documentSummaryTitle}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{s.documentSummary}</p>
        </div>
      )}

      {/* Markdown fallback / Threat Intel Web Grounded Output */}
      {message.markdown && (
        <div className="text-sm text-[#101426] leading-relaxed whitespace-pre-wrap">
          {message.markdown}
        </div>
      )}

      {/* Restored plain text from history when structured breakdown isn't stored */}
      {!s && !message.markdown && (
        <div className="text-sm text-[#101426] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>
      )}

      {/* Structured Sections */}
      {s && (
        <div className="space-y-4">
          {/* Why It May Be Suspicious / Evidence */}
          {s.whySuspicious.length > 0 && (
            <section className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t.analysis.whySuspicious}
              </h4>
              <ul className="space-y-1.5">
                {s.whySuspicious.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#101426] leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#A78BFA] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Recommended Protective Actions */}
          {s.recommendedActions.length > 0 && (
            <section className="rounded-xl bg-[#F5F6FA] p-4 space-y-2.5 border border-slate-200/70">
              <h4 className="text-xs font-semibold text-[#101426] uppercase tracking-wider">
                {t.analysis.recommendedActions}
              </h4>
              <ol className="space-y-2">
                {s.recommendedActions.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#101426] leading-relaxed">
                    <span className="w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-mono font-semibold text-[#101426] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{action}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Prevention & What To Do If It Happens Training */}
          {s.preventionAndPreparedness && s.preventionAndPreparedness.length > 0 && (
            <section className="rounded-xl bg-teal-50/60 p-4 space-y-2.5 border border-[#64C8B5]/45">
              <h4 className="flex items-center gap-2 text-xs font-semibold text-[#0F5347] uppercase tracking-wider">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>{t.analysis.preventionTitle}</span>
              </h4>
              <ul className="space-y-2">
                {s.preventionAndPreparedness.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#101426] leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0F766E] shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Language & Inferred Regional Guidance */}
          {s.regionalContextNote && (
            <div className="rounded-xl bg-[#EDE9FE]/45 border border-[#A78BFA]/45 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#101426] leading-relaxed">
              <Globe className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#101426]">{t.analysis.regionalContextTitle}: </span>
                <span>{s.regionalContextNote}</span>
              </div>
            </div>
          )}

          {/* Psychological Manipulation Analysis */}
          {s.manipulationTechniques.length > 0 && (
            <section className="space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t.analysis.psychologicalTitle}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {s.manipulationTechniques.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 p-3.5 space-y-1.5 bg-white"
                  >
                    <div className="text-sm font-semibold text-[#101426]">{m.technique}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <strong className="text-slate-800">{t.analysis.observedIndicator}: </strong>
                      {m.observedIndicator}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <strong className="text-slate-800">{t.analysis.psychologicalEffect}: </strong>
                      {m.psychologicalEffect}
                    </p>
                    <p className="text-xs text-[#0F5347] leading-relaxed">
                      <strong>{t.analysis.safeVerification}: </strong>
                      {m.safeVerification}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Expandable Technical Indicators */}
          {(s.technicalIndicators.length > 0 || (message.localUrlFindings?.length ?? 0) > 0) && (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setTechExpanded((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-2.5 bg-[#F5F6FA]/70 hover:bg-[#F5F6FA] text-xs font-medium text-[#101426] transition-colors"
              >
                <span>
                  {t.analysis.technicalTitle} (
                  {s.technicalIndicators.length + (message.localUrlFindings?.length ?? 0)})
                </span>
                {techExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {techExpanded && (
                <div className="p-4 space-y-2.5 bg-white border-t border-slate-200 text-xs">
                  {message.localUrlFindings?.map((finding, idx) => (
                    <div key={`local-${idx}`} className="flex items-start gap-2 text-slate-700">
                      <span className="font-mono text-[11px] text-[#6D28D9] shrink-0">URL</span>
                      <span>{finding}</span>
                    </div>
                  ))}
                  {s.technicalIndicators.map((tech, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <div className="flex items-center gap-2 font-semibold text-[#101426]">
                        <span>{tech.indicator}</span>
                        <span className="text-[11px] font-normal text-slate-400">
                          · {tech.status === 'observed' ? 'Observed' : 'Needs verification'}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{tech.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Clarifying Questions */}
          {s.clarifyingQuestions.length > 0 && (
            <section className="space-y-1.5 pt-1">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t.analysis.clarifyingQuestions}
              </h4>
              <ul className="space-y-1">
                {s.clarifyingQuestions.map((q, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-slate-700">
                    • {q}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Uncertainty & Verification Limits */}
          {s.uncertaintyNote && (
            <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200/70 rounded-xl px-3.5 py-2.5 leading-relaxed">
              <span className="font-semibold text-slate-700">{t.analysis.uncertaintyTitle}: </span>
              {s.uncertaintyNote}
            </div>
          )}
        </div>
      )}

      {/* Grounded Web Sources */}
      {message.sources && message.sources.length > 0 && (
        <section className="space-y-2 pt-2 border-t border-slate-100">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {t.analysis.groundedSourcesTitle}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {message.sources.map((src, idx) => (
              <a
                key={idx}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:border-[#A78BFA] text-xs text-[#101426] transition-colors"
              >
                <span className="truncate font-medium">{src.title || src.uri}</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Action & Feedback Footer */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#0F766E]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? t.analysis.copied : t.analysis.copyResponse}</span>
          </button>

          {s && risk !== 'NONE' && (
            <button
              type="button"
              onClick={() => onSaveReport(message)}
              disabled={isSaved}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-65 transition-colors"
            >
              {isSaved ? (
                <BookmarkCheck className="w-3.5 h-3.5 text-[#0F766E]" />
              ) : (
                <BookmarkPlus className="w-3.5 h-3.5" />
              )}
              <span>{isSaved ? t.analysis.saved : t.analysis.saveReport}</span>
            </button>
          )}

          {s && (
            <button
              type="button"
              onClick={() => onInspectInAnalysis(message)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#6D28D9] hover:bg-[#EDE9FE]/60 transition-colors"
            >
              <span>{t.analysis.inspectAnalysis}</span>
            </button>
          )}

          {canShowBreathingOption && onOpenBreathing && (
            <button
              type="button"
              onClick={() => onOpenBreathing(message.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#64C8B5]/60 bg-[#64C8B5]/10 text-xs font-medium text-[#0F5347] hover:bg-[#64C8B5]/20 transition-colors"
            >
              <Wind className="w-3.5 h-3.5" />
              <span>{t.breathing.openBreathing}</span>
            </button>
          )}
        </div>

        {/* Quick Feedback */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {message.feedback ? (
            <span className="text-[#0F5347] font-medium">{t.analysis.feedbackThanks}</span>
          ) : (
            <>
              <span className="hidden sm:inline">{t.analysis.feedbackPrompt}</span>
              <button
                type="button"
                onClick={() => onFeedback(message.id, 'helpful')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 hover:bg-teal-50 hover:border-[#64C8B5] text-slate-700 transition-colors"
                title={t.analysis.feedbackYes}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span className="sr-only sm:not-sr-only">{t.analysis.feedbackYes}</span>
              </button>
              <button
                type="button"
                onClick={() => onFeedback(message.id, 'needs_improvement')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 hover:bg-amber-50 hover:border-[#F4B860] text-slate-700 transition-colors"
                title={t.analysis.feedbackImprove}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                <span className="sr-only sm:not-sr-only">{t.analysis.feedbackImprove}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
