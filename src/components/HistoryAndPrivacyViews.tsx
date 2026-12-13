import React from 'react';
import type { User } from 'firebase/auth';
import {
  AlertOctagon,
  Globe,
  History,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { getRiskStyle } from './AnalysisCard';
import type { TranslationBundle } from '../i18n/translations';
import type { Conversation, Language } from '../types/spera';

interface HistoryViewProps {
  t: TranslationBundle;
  conversations: Conversation[];
  onOpenConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
}

export const ConversationHistoryView: React.FC<HistoryViewProps> = ({
  t,
  conversations,
  onOpenConversation,
  onDeleteConversation,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-semibold text-[#101426]">{t.history.title}</h2>
        <p className="text-sm text-slate-600">{t.history.subtitle}</p>
      </div>

      {conversations.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F5F6FA] text-slate-400 flex items-center justify-center">
            <History className="w-6 h-6" />
          </div>
          <h3 className="font-display text-base font-semibold text-[#101426]">
            {t.history.emptyTitle}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">{t.history.emptyDesc}</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {conversations.map((conv) => {
            const riskStyle = getRiskStyle(conv.lastRiskLevel);
            const riskLabel = t.analysis.riskLabels[conv.lastRiskLevel].label;
            return (
              <div
                key={conv.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F5F6FA]/60 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="font-medium text-sm text-[#101426] truncate">{conv.title}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium ${riskStyle.bg} ${riskStyle.border} ${riskStyle.text}`}
                    >
                      {riskLabel}
                    </span>
                    <span className="font-mono tabular-nums">
                      {conv.messageCount} {t.history.messagesUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(conv.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenConversation(conv.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#101426] text-white text-xs font-medium hover:bg-slate-800 transition-colors"
                  >
                    {t.history.openConversation}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteConversation(conv.id)}
                    aria-label={t.history.deleteConversation}
                    className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-[#9F1239] hover:border-rose-200 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface SettingsPrivacyViewProps {
  t: TranslationBundle;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  saveHistoryEnabled: boolean;
  onToggleSaveHistory: (val: boolean) => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const SettingsPrivacyView: React.FC<SettingsPrivacyViewProps> = ({
  t,
  language,
  onLanguageChange,
  saveHistoryEnabled,
  onToggleSaveHistory,
  user,
  onSignIn,
  onSignOut,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-semibold text-[#101426]">
          {t.settingsPrivacy.title}
        </h2>
        <p className="text-sm text-slate-600">{t.settingsPrivacy.subtitle}</p>
      </div>

      {/* Preferences */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <h3 className="font-display text-base font-semibold text-[#101426]">
          {t.settingsPrivacy.preferencesTitle}
        </h3>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-0.5 max-w-lg">
            <div className="flex items-center gap-2 text-sm font-medium text-[#101426]">
              <Globe className="w-4 h-4 text-[#6D28D9]" />
              <span>{t.settingsPrivacy.languageTitle}</span>
            </div>
            <p className="text-xs text-slate-500">{t.settingsPrivacy.languageDesc}</p>
          </div>
          <div className="inline-flex items-center p-1 bg-[#F5F6FA] border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                language === 'en' ? 'bg-white text-[#101426] shadow-xs' : 'text-slate-600'
              }`}
            >
              English (LTR)
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('fa')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                language === 'fa' ? 'bg-white text-[#101426] shadow-xs' : 'text-slate-600'
              }`}
            >
              فارسی (RTL)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-0.5 max-w-lg">
            <div className="text-sm font-medium text-[#101426]">
              {t.settingsPrivacy.historyTitle}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t.settingsPrivacy.historyDesc}
            </p>
            {!user && (
              <p className="text-xs text-[#6D28D9] pt-1">{t.settingsPrivacy.historySignedOutNote}</p>
            )}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={saveHistoryEnabled}
            disabled={!user}
            onClick={() => onToggleSaveHistory(!saveHistoryEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-45 ${
              saveHistoryEnabled && user ? 'bg-[#101426]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                saveHistoryEnabled && user
                  ? language === 'fa'
                    ? '-translate-x-6'
                    : 'translate-x-6'
                  : language === 'fa'
                  ? '-translate-x-1'
                  : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Account Session */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-sm font-medium text-[#101426]">
              {t.settingsPrivacy.accountTitle}
            </div>
            <div className="text-xs text-slate-500">
              {user ? `${t.settingsPrivacy.signedInAs} ${user.email}` : t.sidebar.localSessionOnly}
            </div>
          </div>
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-[#101426] hover:bg-[#F5F6FA]"
            >
              {t.sidebar.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 rounded-xl bg-[#101426] text-white text-xs font-medium hover:bg-slate-800"
            >
              {t.sidebar.signInGoogle}
            </button>
          )}
        </div>
      </section>

      {/* Privacy & Trust Center */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#0F766E]" />
          <h3 className="font-display text-base font-semibold text-[#101426]">
            {t.settingsPrivacy.trustCenterTitle}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {t.settingsPrivacy.trustPoints.map((pt, idx) => (
            <div key={idx} className="rounded-xl bg-[#F5F6FA] border border-slate-200/80 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#101426]">
                <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
                <span>{pt.title}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{pt.body}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-rose-50/70 border border-[#E66B73]/50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#881337]">
            <AlertOctagon className="w-4 h-4 shrink-0" />
            <span>{t.settingsPrivacy.neverShareTitle}</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#881337]">
            {t.settingsPrivacy.neverShareItems.map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
