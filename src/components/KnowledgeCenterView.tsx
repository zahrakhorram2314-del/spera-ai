import React from 'react';
import { ArrowRight, BookOpen, Brain, Shield, ShieldCheck } from 'lucide-react';
import type {
  KnowledgeFilter,
  KnowledgeScamType,
  TranslationBundle,
} from '../i18n/translations';

interface KnowledgeCenterViewProps {
  t: TranslationBundle;
  filter: KnowledgeFilter;
  onFilterChange: (f: KnowledgeFilter) => void;
  onAskSpera: (prompt: string) => void;
}

const SCAM_FILTER_IDS: KnowledgeScamType[] = [
  'phishing',
  'smishing',
  'impersonation',
  'malware',
];

export const KnowledgeCenterView: React.FC<KnowledgeCenterViewProps> = ({
  t,
  filter,
  onFilterChange,
  onAskSpera,
}) => {
  const filters: Array<{ id: KnowledgeFilter; label: string; count: number }> = [
    { id: 'all', label: t.knowledge.filterAll, count: t.knowledge.articles.length },
    {
      id: 'phishing',
      label: t.knowledge.filterPhishing,
      count: t.knowledge.articles.filter((a) => a.scamTypes.includes('phishing')).length,
    },
    {
      id: 'smishing',
      label: t.knowledge.filterSmishing,
      count: t.knowledge.articles.filter((a) => a.scamTypes.includes('smishing')).length,
    },
    {
      id: 'impersonation',
      label: t.knowledge.filterImpersonation,
      count: t.knowledge.articles.filter((a) => a.scamTypes.includes('impersonation')).length,
    },
    {
      id: 'malware',
      label: t.knowledge.filterMalware,
      count: t.knowledge.articles.filter((a) => a.scamTypes.includes('malware')).length,
    },
    {
      id: 'threats',
      label: t.knowledge.filterThreats,
      count: t.knowledge.articles.filter((a) => a.category === 'threats').length,
    },
    {
      id: 'psychology',
      label: t.knowledge.filterPsychology,
      count: t.knowledge.articles.filter((a) => a.category === 'psychology').length,
    },
    {
      id: 'habits',
      label: t.knowledge.filterHabits,
      count: t.knowledge.articles.filter((a) => a.category === 'habits').length,
    },
  ];

  const isScamFilter = (f: KnowledgeFilter): f is KnowledgeScamType =>
    (SCAM_FILTER_IDS as string[]).includes(f);

  const articles =
    filter === 'all'
      ? t.knowledge.articles
      : isScamFilter(filter)
      ? t.knowledge.articles.filter((a) => a.scamTypes.includes(filter))
      : t.knowledge.articles.filter((a) => a.category === filter);

  const getCategoryIcon = (cat: 'threats' | 'psychology' | 'habits') => {
    if (cat === 'threats') return <Shield className="w-4 h-4 text-[#6D28D9]" />;
    if (cat === 'psychology') return <Brain className="w-4 h-4 text-[#B45309]" />;
    return <ShieldCheck className="w-4 h-4 text-[#0F766E]" />;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-medium text-[#6D28D9]">
          <BookOpen className="w-4 h-4" />
          <span>{t.nav.knowledge}</span>
        </div>
        <h2 className="font-display text-2xl font-semibold text-[#101426]">{t.knowledge.title}</h2>
        <p className="text-sm text-slate-600 max-w-2xl">{t.knowledge.subtitle}</p>
      </div>

      {/* Category & Scam-Type Filter Tabs */}
      <div className="space-y-2">
        <div
          role="tablist"
          aria-label={t.knowledge.title}
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl"
        >
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(f.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#101426] text-white'
                    : 'text-slate-600 hover:text-[#101426] hover:bg-[#F5F6FA]'
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    active ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 font-mono tabular-nums">
          {t.knowledge.showingCount} {articles.length} {t.knowledge.guidesUnit}
        </p>
      </div>

      {/* Articles Grid */}
      {articles.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          {t.knowledge.emptyFilter}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {articles.map((article) => {
            const categoryLabel =
              article.category === 'threats'
                ? t.knowledge.filterThreats
                : article.category === 'psychology'
                ? t.knowledge.filterPsychology
                : t.knowledge.filterHabits;
            const scamLabels = article.scamTypes
              .map((st) => t.knowledge.scamTypeLabels[st])
              .join(' · ');

            return (
              <article
                key={article.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {getCategoryIcon(article.category)}
                    <span>{categoryLabel}</span>
                    {scamLabels && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{scamLabels}</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-base font-semibold text-[#101426]">
                    {article.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{article.summary}</p>

                  <div className="space-y-1.5 pt-1">
                    <div className="text-xs font-semibold text-slate-700">{t.knowledge.keySigns}</div>
                    <ul className="space-y-1 text-xs text-slate-600 leading-relaxed">
                      {article.keySigns.map((sign, i) => (
                        <li key={i}>• {sign}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#F5F6FA] border border-slate-200/80 p-3 text-xs text-[#101426] leading-relaxed">
                    <strong className="text-[#0F5347]">{t.knowledge.protectiveStep}: </strong>
                    {article.protectiveStep}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onAskSpera(article.promptExample)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:text-[#101426] transition-colors pt-1 w-fit"
                >
                  <span>{t.knowledge.askSpera}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
