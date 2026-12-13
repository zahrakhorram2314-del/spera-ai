import React from 'react';
import { Download, FileText, HeartHandshake, Trash2 } from 'lucide-react';
import { getRiskStyle } from './AnalysisCard';
import type { TranslationBundle } from '../i18n/translations';
import type { SecurityReport } from '../types/spera';

interface SecurityReportsViewProps {
  t: TranslationBundle;
  reports: SecurityReport[];
  onExportReport: (report: SecurityReport) => void;
  onDeleteReport: (id: string) => void;
}

export const SecurityReportsView: React.FC<SecurityReportsViewProps> = ({
  t,
  reports,
  onExportReport,
  onDeleteReport,
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-semibold text-[#101426]">{t.reports.title}</h2>
        <p className="text-sm text-slate-600">{t.reports.subtitle}</p>
      </div>

      {reports.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F5F6FA] text-slate-400 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="font-display text-base font-semibold text-[#101426]">
            {t.reports.emptyTitle}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">{t.reports.emptyDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {reports.map((report) => {
            const riskStyle = getRiskStyle(report.riskLevel);
            const riskMeta = t.analysis.riskLabels[report.riskLevel];
            return (
              <article
                key={report.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold ${riskStyle.bg} ${riskStyle.border} ${riskStyle.text}`}
                      >
                        {riskStyle.icon}
                        <span>{riskMeta.label}</span>
                      </span>
                      <span className="font-mono tabular-nums">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                      {report.calmModeTriggered && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#0F5347] font-medium">
                            <HeartHandshake className="w-3.5 h-3.5" />
                            {t.reports.calmTagged}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#101426]">
                      {report.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onExportReport(report)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-[#101426] hover:bg-[#F5F6FA] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.reports.exportMarkdown}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReport(report.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-[#9F1239] hover:border-rose-200 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.reports.deleteReport}</span>
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{report.summary}</p>

                {report.recommendedActions.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-500 mb-1.5">
                      {t.analysis.recommendedActions}
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {report.recommendedActions.slice(0, 3).map((act, idx) => (
                        <li key={idx}>• {act}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
