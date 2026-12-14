import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  AudioLines,
  BookOpen,
  Brain,
  Check,
  Download,
  Menu,
  Paperclip,
  Settings,
  Share2,
  Shield,
  Link2,
  X,
} from 'lucide-react';
import { AnalysisCard } from './components/AnalysisCard';
import { AnimationStudioView } from './components/AnimationStudioView';
import { resolveBreathingReason } from './components/GuidedBreathingWidget';
import {
  ConversationHistoryView,
  SettingsPrivacyView,
} from './components/HistoryAndPrivacyViews';
import { KnowledgeCenterView } from './components/KnowledgeCenterView';
import { SecurityReportsView } from './components/SecurityReportsView';
import { Sidebar } from './components/Sidebar';
import { SmartComposer } from './components/SmartComposer';
import { SperaLogo } from './components/SperaLogo';
import { ThreatAnalysisView } from './components/ThreatAnalysisView';
import { VoiceLivePanel } from './components/VoiceLivePanel';
import { TRANSLATIONS, type KnowledgeFilter } from './i18n/translations';
import {
  deleteUserConversation,
  deleteUserReport,
  ensureUserProfile,
  loadConversationMessages,
  loadUserConversations,
  loadUserReports,
  persistConversationAndMessages,
  persistFeedback,
  persistSecurityReport,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
  testFirestoreConnection,
  updateUserPreferences,
} from './lib/firebase';
import type {
  AnalysisMode,
  AttachedFilePayload,
  ChatMessage,
  Conversation,
  Language,
  NavSection,
  RiskLevel,
  SecurityReport,
  StructuredAnalysis,
} from './types/spera';

function makeSafeId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9-]/g, '')
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${random}`.slice(0, 80);
}

function buildMarkdownFromReport(report: SecurityReport): string {
  const lines = [
    `# Mana Guard Security Report: ${report.title}`,
    '',
    `- **Risk Classification:** ${report.riskLevel}`,
    `- **Generated:** ${new Date(report.createdAt).toISOString()}`,
    `- **Calm Advisor Mode:** ${report.calmModeTriggered ? 'Yes' : 'No'}`,
    '',
    '## Summary',
    report.summary,
    '',
  ];
  if (report.evidencePoints.length > 0) {
    lines.push('## Observable Evidence', ...report.evidencePoints.map((e) => `- ${e}`), '');
  }
  if (report.manipulationTechniques.length > 0) {
    lines.push(
      '## Psychological Manipulation Indicators',
      ...report.manipulationTechniques.map((m) => `- ${m}`),
      ''
    );
  }
  if (report.technicalIndicators.length > 0) {
    lines.push(
      '## Technical Indicators',
      ...report.technicalIndicators.map((t) => `- ${t}`),
      ''
    );
  }
  if (report.recommendedActions.length > 0) {
    lines.push(
      '## Recommended Protective Actions',
      ...report.recommendedActions.map((a, i) => `${i + 1}. ${a}`),
      ''
    );
  }
  if (report.uncertaintyNote) {
    lines.push('## Verification Scope & Uncertainty', report.uncertaintyNote, '');
  }
  return lines.join('\n');
}

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [activeNav, setActiveNav] = useState<NavSection>('assistant');
  const [knowledgeFilter, setKnowledgeFilter] = useState<KnowledgeFilter>('all');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Auth & persistence state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [saveHistoryEnabled, setSaveHistoryEnabled] = useState(true);

  // Conversations & Reports
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string>(() =>
    makeSafeId('conv')
  );
  const [reports, setReports] = useState<SecurityReport[]>([]);
  const [savedMessageIds, setSavedMessageIds] = useState<Set<string>>(() => new Set());
  const [inspectedMessage, setInspectedMessage] = useState<ChatMessage | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Composer state
  const [messageInput, setMessageInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [attachment, setAttachment] = useState<AttachedFilePayload | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [mode, setMode] = useState<AnalysisMode>('standard');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [activeBreathingMessageId, setActiveBreathingMessageId] = useState<string | null>(null);
  const [voiceLiveOpen, setVoiceLiveOpen] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[language];

  // Sync HTML dir and lang attributes
  useEffect(() => {
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Firestore startup connection test & Auth subscription
  useEffect(() => {
    testFirestoreConnection();
    const unsub = subscribeToAuth(async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      if (firebaseUser) {
        try {
          const prefs = await ensureUserProfile(firebaseUser, language);
          setLanguage(prefs.preferredLanguage);
          setSaveHistoryEnabled(prefs.saveHistoryEnabled);

          const [cloudConvs, cloudReports] = await Promise.all([
            loadUserConversations(firebaseUser.uid),
            loadUserReports(firebaseUser.uid),
          ]);
          setConversations(cloudConvs);
          setReports(cloudReports);
        } catch (err) {
          console.error('Failed loading user data:', err);
        }
      }
    });
    return unsub;
  }, []);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const activeMessages = activeConversation?.messages ?? [];

  useEffect(() => {
    if (activeNav === 'assistant' && activeMessages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages.length, isAnalyzing, activeNav]);

  const handleLanguageChange = async (nextLang: Language) => {
    setLanguage(nextLang);
    if (user) {
      try {
        await updateUserPreferences(user.uid, { preferredLanguage: nextLang });
      } catch (err) {
        console.error('Failed updating language preference:', err);
      }
    }
  };

  const handleToggleSaveHistory = async (enabled: boolean) => {
    setSaveHistoryEnabled(enabled);
    if (user) {
      try {
        await updateUserPreferences(user.uid, { saveHistoryEnabled: enabled });
      } catch (err) {
        console.error('Failed updating history preference:', err);
      }
    }
  };

  const handleSignIn = async () => {
    setErrorBanner(null);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in was canceled or failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setErrorBanner(msg);
      }
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setConversations([]);
    setReports([]);
    setInspectedMessage(null);
    setActiveConversationId(makeSafeId('conv'));
  };

  const handleNewChat = () => {
    const newId = makeSafeId('conv');
    setActiveConversationId(newId);
    setActiveNav('assistant');
    setErrorBanner(null);
    setActiveBreathingMessageId(null);
    setMessageInput('');
    setUrlInput('');
    setAttachment(null);
    setShowUrlInput(false);
    setMode('standard');
  };

  const handleOpenConversation = async (convId: string) => {
    setActiveConversationId(convId);
    setActiveNav('assistant');
    setActiveBreathingMessageId(null);
    const existing = conversations.find((c) => c.id === convId);
    if (user && existing && existing.messages.length === 0 && existing.messageCount > 0) {
      try {
        const msgs = await loadConversationMessages(user.uid, convId);
        setConversations((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, messages: msgs } : c))
        );
      } catch (err) {
        console.error('Failed loading conversation messages:', err);
      }
    }
  };

  const handleDeleteConversation = async (convId: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    if (convId === activeConversationId) {
      setActiveConversationId(makeSafeId('conv'));
    }
    if (user) {
      try {
        await deleteUserConversation(convId);
      } catch (err) {
        console.error('Failed deleting conversation:', err);
      }
    }
  };

  const handleClearComposer = () => {
    setMessageInput('');
    setUrlInput('');
    setAttachment(null);
    setFileError(null);
  };

  const handleAnalyzeSubmit = async () => {
    const trimmedMessage = messageInput.trim();
    const trimmedUrl = urlInput.trim();
    if (!trimmedMessage && !trimmedUrl && !attachment) return;

    setErrorBanner(null);
    setIsAnalyzing(true);

    const isNewConv = !activeConversation;
    const convId = activeConversationId;
    const userMsgId = makeSafeId('msg');
    const nowIso = new Date().toISOString();

    const userDisplayContent =
      trimmedMessage ||
      (trimmedUrl ? `Inspect URL: ${trimmedUrl}` : `Analyze file: ${attachment?.name}`);

    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: userDisplayContent,
      createdAt: nowIso,
      attachmentName: attachment?.name,
      analyzedUrl: trimmedUrl || undefined,
    };

    const currentHistory = activeMessages.slice(-8).map((m) => ({
      role: m.role,
      content: m.structured
        ? `${m.structured.overallStatus} (${m.structured.riskLevel})`
        : m.content,
    }));

    const initialTitle = (trimmedMessage || trimmedUrl || attachment?.name || 'Security Analysis')
      .replace(/\s+/g, ' ')
      .slice(0, 72);

    // Optimistic append of user message
    const baseConv: Conversation = activeConversation
      ? {
          ...activeConversation,
          messages: [...activeConversation.messages, userMsg],
          messageCount: activeConversation.messages.length + 1,
          updatedAt: nowIso,
        }
      : {
          id: convId,
          title: initialTitle,
          language,
          mode,
          lastRiskLevel: 'NONE',
          messageCount: 1,
          updatedAt: nowIso,
          messages: [userMsg],
        };

    setConversations((prev) => {
      const exists = prev.some((c) => c.id === convId);
      if (exists) {
        return prev.map((c) => (c.id === convId ? baseConv : c));
      }
      return [baseConv, ...prev];
    });

    const submittedAttachment = attachment;
    setMessageInput('');
    setUrlInput('');
    setAttachment(null);
    setShowUrlInput(false);

    try {
      const res = await fetch('/api/spera/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmedMessage,
          url: trimmedUrl || undefined,
          language,
          mode,
          history: currentHistory,
          attachment: submittedAttachment
            ? {
                name: submittedAttachment.name,
                mimeType: submittedAttachment.mimeType,
                dataBase64: submittedAttachment.dataBase64,
              }
            : undefined,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || 'Analysis request failed.');
      }

      const assistantMsgId = makeSafeId('msg');
      const assistantTime = new Date().toISOString();

      let assistantMsg: ChatMessage;
      let resolvedRisk: RiskLevel = 'NONE';
      let resolvedTitle = baseConv.title;

      if (payload.kind === 'grounded_markdown') {
        const markdownRisk: RiskLevel =
          payload.mode === 'universal' ? 'NONE' : 'SUSPICIOUS';
        resolvedRisk = markdownRisk;
        assistantMsg = {
          id: assistantMsgId,
          role: 'assistant',
          content: payload.markdown || '',
          markdown: payload.markdown || '',
          sources: payload.sources || [],
          localUrlFindings: payload.localUrlFindings || [],
          modelUsed: payload.modelUsed,
          mode: payload.mode,
          detectedSensitiveData: payload.detectedSensitiveData,
          calmModeTriggered: Boolean(payload.calmModeTriggered),
          highStressDetected: Boolean(payload.highStressDetected),
          voiceCallThreatDetected: Boolean(payload.voiceCallThreatDetected),
          riskLevel: markdownRisk,
          createdAt: assistantTime,
        };
      } else {
        const structured: StructuredAnalysis = payload.analysis;
        resolvedRisk = structured.riskLevel || 'NONE';
        if (isNewConv && structured.reportTitle) {
          resolvedTitle = structured.reportTitle.slice(0, 120);
        }
        assistantMsg = {
          id: assistantMsgId,
          role: 'assistant',
          content: `${structured.overallStatus}\n\n${structured.whySuspicious.join('\n')}\n\n${structured.recommendedActions.join('\n')}`,
          structured,
          sources: payload.sources || [],
          localUrlFindings: payload.localUrlFindings || [],
          modelUsed: payload.modelUsed,
          mode: payload.mode,
          detectedSensitiveData: payload.detectedSensitiveData,
          calmModeTriggered: Boolean(structured.calmModeTriggered),
          highStressDetected: Boolean(payload.highStressDetected),
          voiceCallThreatDetected: Boolean(payload.voiceCallThreatDetected),
          riskLevel: resolvedRisk,
          createdAt: assistantTime,
        };
        setInspectedMessage(assistantMsg);
      }

      const breathingReason = resolveBreathingReason(
        assistantMsg,
        Boolean(payload.highStressDetected)
      );
      if (breathingReason !== null) {
        assistantMsg.breathingRecommended = true;
        setActiveBreathingMessageId(assistantMsg.id);
      }

      const updatedConv: Conversation = {
        ...baseConv,
        title: resolvedTitle,
        lastRiskLevel: resolvedRisk,
        messageCount: baseConv.messages.length + 1,
        updatedAt: assistantTime,
        messages: [...baseConv.messages, assistantMsg],
      };

      setConversations((prev) => prev.map((c) => (c.id === convId ? updatedConv : c)));

      if (user && saveHistoryEnabled) {
        await persistConversationAndMessages(
          user.uid,
          updatedConv,
          [userMsg, assistantMsg],
          isNewConv
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to complete analysis.';
      setErrorBanner(msg);
      setMessageInput(trimmedMessage);
      setUrlInput(trimmedUrl);
      if (trimmedUrl) setShowUrlInput(true);
      if (submittedAttachment) setAttachment(submittedAttachment);
      setConversations((prev) =>
        isNewConv
          ? prev.filter((c) => c.id !== convId)
          : prev.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    messages: c.messages.filter((m) => m.id !== userMsgId),
                    messageCount: Math.max(0, c.messageCount - 1),
                  }
                : c
            )
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveReport = async (msg: ChatMessage) => {
    if (!msg.structured || msg.structured.riskLevel === 'NONE') return;
    const s = msg.structured;
    const newReport: SecurityReport = {
      id: makeSafeId('rep'),
      conversationId: activeConversationId,
      title: s.reportTitle || activeConversation?.title || 'Mana Guard Security Report',
      riskLevel: s.riskLevel as SecurityReport['riskLevel'],
      summary: s.overallStatus,
      evidencePoints: s.whySuspicious,
      manipulationTechniques: s.manipulationTechniques.map(
        (m) => `${m.technique}: ${m.observedIndicator}`
      ),
      technicalIndicators: [
        ...(msg.localUrlFindings || []),
        ...s.technicalIndicators.map((tItem) => `${tItem.indicator}: ${tItem.detail}`),
      ],
      recommendedActions: s.recommendedActions,
      uncertaintyNote: s.uncertaintyNote,
      calmModeTriggered: Boolean(s.calmModeTriggered),
      language,
      createdAt: new Date().toISOString(),
    };

    setReports((prev) => [newReport, ...prev]);
    setSavedMessageIds((prev) => new Set(prev).add(msg.id));

    if (user && saveHistoryEnabled) {
      try {
        await persistSecurityReport(user.uid, newReport);
      } catch (err) {
        console.error('Failed persisting report:', err);
      }
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    if (user) {
      try {
        await deleteUserReport(reportId);
      } catch (err) {
        console.error('Failed deleting report:', err);
      }
    }
  };

  const handleFeedback = async (
    messageId: string,
    rating: 'helpful' | 'needs_improvement'
  ) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversationId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, feedback: rating } : m
              ),
            }
          : c
      )
    );
    if (user && saveHistoryEnabled && activeConversation) {
      try {
        await persistFeedback(
          user.uid,
          makeSafeId('fb'),
          activeConversationId,
          messageId,
          rating
        );
      } catch (err) {
        console.error('Failed saving feedback:', err);
      }
    }
  };

  const handleShareSummary = async () => {
    const latestAssistant = [...activeMessages]
      .reverse()
      .find((m) => m.role === 'assistant');
    const summaryText = latestAssistant?.structured
      ? `Mana Guard Assessment [${latestAssistant.structured.riskLevel}]: ${latestAssistant.structured.overallStatus}\nRecommended steps:\n${latestAssistant.structured.recommendedActions
          .map((a, i) => `${i + 1}. ${a}`)
          .join('\n')}`
      : 'Mana Guard — Empathetic AI Security Companion';
    try {
      await navigator.clipboard.writeText(summaryText);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleExportActiveConversation = () => {
    const latestStructured = [...activeMessages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.structured)?.structured;

    if (latestStructured && latestStructured.riskLevel !== 'NONE') {
      const report: SecurityReport = {
        id: makeSafeId('exp'),
        conversationId: activeConversationId,
        title: latestStructured.reportTitle || activeConversation?.title || 'Mana Guard Report',
        riskLevel: latestStructured.riskLevel,
        summary: latestStructured.overallStatus,
        evidencePoints: latestStructured.whySuspicious,
        manipulationTechniques: latestStructured.manipulationTechniques.map(
          (m) => `${m.technique}: ${m.observedIndicator}`
        ),
        technicalIndicators: latestStructured.technicalIndicators.map(
          (ti) => `${ti.indicator}: ${ti.detail}`
        ),
        recommendedActions: latestStructured.recommendedActions,
        uncertaintyNote: latestStructured.uncertaintyNote,
        calmModeTriggered: latestStructured.calmModeTriggered,
        language,
        createdAt: new Date().toISOString(),
      };
      downloadMarkdown('mana-guard-security-report.md', buildMarkdownFromReport(report));
      return;
    }

    const transcript = activeMessages
      .map((m) => `### ${m.role === 'user' ? 'User' : 'Mana Guard'}\n${m.content}\n`)
      .join('\n');
    downloadMarkdown(
      'mana-guard-consultation.md',
      `# Mana Guard Consultation\n\n${transcript || 'No messages in current session.'}`
    );
  };

  const activeNavTitle = t.nav[activeNav];

  return (
    <div
      dir={language === 'fa' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F5F6FA] text-[#101426] flex"
    >
      <Sidebar
        t={t}
        language={language}
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onNewChat={handleNewChat}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleOpenConversation}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        saveHistoryEnabled={saveHistoryEnabled}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 bg-[#F5F6FA]/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl bg-white border border-slate-200 text-[#101426] hover:bg-slate-50"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display text-sm sm:text-base font-semibold text-[#101426] whitespace-nowrap">
                Mana Guard
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="text-xs sm:text-sm text-slate-600 truncate">
                {activeNavTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setVoiceLiveOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#101426] text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <AudioLines className="w-3.5 h-3.5 text-[#64C8B5]" />
              <span className="hidden sm:inline">{t.audioTools.voiceChatBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => handleLanguageChange(language === 'en' ? 'fa' : 'en')}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#101426] hover:border-[#A78BFA] transition-colors whitespace-nowrap shrink-0"
            >
              {t.topbar.languageLabel}
            </button>

            <button
              type="button"
              onClick={handleShareSummary}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              {shareCopied ? (
                <Check className="w-3.5 h-3.5 text-[#0F766E]" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              <span>{shareCopied ? t.topbar.sharedCopied : t.topbar.share}</span>
            </button>

            <button
              type="button"
              onClick={handleExportActiveConversation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.topbar.exportReport}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('settings')}
              aria-label={t.topbar.settings}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-[#101426] hover:bg-slate-50 transition-colors shrink-0"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 px-4 sm:px-8 py-6">
          {errorBanner && (
            <div
              role="alert"
              className="max-w-4xl mx-auto mb-5 flex items-start justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-[#E66B73] text-[#881337] text-xs sm:text-sm"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                aria-label="Dismiss error"
                className="p-1 rounded-md hover:bg-rose-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeNav === 'assistant' && (
            <div className="max-w-4xl mx-auto flex flex-col min-h-[calc(100vh-130px)]">
              {activeMessages.length === 0 ? (
                /* Welcome State */
                <div className="flex-1 flex flex-col justify-center py-4 sm:py-8 space-y-8">
                  <div className="text-center space-y-3 max-w-2xl mx-auto">
                    <div className="flex justify-center pb-1">
                      <SperaLogo size="lg" animated />
                    </div>
                    <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#101426] tracking-tight text-balance">
                      {t.welcome.greeting}
                      <span className="block text-slate-700 font-medium mt-1">
                        {t.welcome.question}
                      </span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
                      {t.welcome.subtitle}
                    </p>
                  </div>

                  <SmartComposer
                    t={t}
                    language={language}
                    message={messageInput}
                    onMessageChange={setMessageInput}
                    url={urlInput}
                    onUrlChange={setUrlInput}
                    showUrlInput={showUrlInput}
                    onToggleUrlInput={() => setShowUrlInput((v) => !v)}
                    attachment={attachment}
                    onAttachmentChange={setAttachment}
                    mode={mode}
                    onModeChange={setMode}
                    isLoading={isAnalyzing}
                    onSubmit={handleAnalyzeSubmit}
                    onClear={handleClearComposer}
                    onOpenVoiceLive={() => setVoiceLiveOpen(true)}
                    showShortcuts
                    fileError={fileError}
                    onFileError={setFileError}
                  />

                  {/* Three Feature Cards Below Main Input Area */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    {t.featureCards.map((card) => {
                      const icon =
                        card.id === 'threats' ? (
                          <Shield className="w-5 h-5 text-[#6D28D9]" />
                        ) : card.id === 'psychology' ? (
                          <Brain className="w-5 h-5 text-[#B45309]" />
                        ) : (
                          <BookOpen className="w-5 h-5 text-[#0F766E]" />
                        );
                      const bgTint =
                        card.id === 'threats'
                          ? 'bg-[#EDE9FE]/70'
                          : card.id === 'psychology'
                          ? 'bg-amber-50'
                          : 'bg-teal-50';
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => {
                            setKnowledgeFilter(card.id);
                            setActiveNav('knowledge');
                          }}
                          className="text-start bg-white border border-slate-200 rounded-2xl p-5 hover:border-[#A78BFA] hover:shadow-xs transition-all space-y-3 group"
                        >
                          <div
                            className={`w-10 h-10 rounded-xl ${bgTint} flex items-center justify-center`}
                          >
                            {icon}
                          </div>
                          <div className="space-y-1">
                            <h3 className="font-display text-sm font-semibold text-[#101426] group-hover:text-[#6D28D9] transition-colors">
                              {card.title}
                            </h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {card.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Active Conversation Thread */
                <div className="flex-1 flex flex-col justify-between gap-6">
                  <div className="space-y-5 pb-4">
                    {activeMessages.map((msg) =>
                      msg.role === 'user' ? (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl bg-[#101426] text-white px-4 py-3.5 text-sm leading-relaxed space-y-2 shadow-xs">
                            <div className="whitespace-pre-wrap">{msg.content}</div>
                            {(msg.attachmentName || msg.analyzedUrl) && (
                              <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-white/15 text-[11px] text-slate-300">
                                {msg.attachmentName && (
                                  <span className="inline-flex items-center gap-1">
                                    <Paperclip className="w-3 h-3" />
                                    {msg.attachmentName}
                                  </span>
                                )}
                                {msg.analyzedUrl && (
                                  <span className="inline-flex items-center gap-1 font-mono break-all">
                                    <Link2 className="w-3 h-3 shrink-0" />
                                    {msg.analyzedUrl}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div key={msg.id} className="flex items-start gap-3">
                          <div className="hidden sm:block pt-1">
                            <SperaLogo size="sm" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <AnalysisCard
                              t={t}
                              message={msg}
                              isSaved={savedMessageIds.has(msg.id)}
                              onSaveReport={handleSaveReport}
                              onInspectInAnalysis={(m) => {
                                setInspectedMessage(m);
                                setActiveNav('analysis');
                              }}
                              onFeedback={handleFeedback}
                              breathingActive={activeBreathingMessageId === msg.id}
                              onOpenBreathing={(id) => setActiveBreathingMessageId(id)}
                              onDismissBreathing={() => setActiveBreathingMessageId(null)}
                            />
                          </div>
                        </div>
                      )
                    )}

                    {isAnalyzing && (
                      <div className="flex items-start gap-3">
                        <div className="hidden sm:block pt-1">
                          <SperaLogo size="sm" />
                        </div>
                        <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm text-slate-600 flex items-center gap-3">
                          <div className="flex items-center gap-1" aria-hidden="true">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#A78BFA] animate-bounce" />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#64C8B5] animate-bounce"
                              style={{ animationDelay: '150ms' }}
                            />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#101426] animate-bounce"
                              style={{ animationDelay: '300ms' }}
                            />
                          </div>
                          <span>{t.composer.analyzing}</span>
                        </div>
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>

                  <div className="sticky bottom-0 bg-[#F5F6FA]/95 backdrop-blur-sm pt-2 pb-3">
                    <SmartComposer
                      t={t}
                      language={language}
                      message={messageInput}
                      onMessageChange={setMessageInput}
                      url={urlInput}
                      onUrlChange={setUrlInput}
                      showUrlInput={showUrlInput}
                      onToggleUrlInput={() => setShowUrlInput((v) => !v)}
                      attachment={attachment}
                      onAttachmentChange={setAttachment}
                      mode={mode}
                      onModeChange={setMode}
                      isLoading={isAnalyzing}
                      onSubmit={handleAnalyzeSubmit}
                      onClear={handleClearComposer}
                      onOpenVoiceLive={() => setVoiceLiveOpen(true)}
                      fileError={fileError}
                      onFileError={setFileError}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeNav === 'analysis' && (
            <ThreatAnalysisView
              t={t}
              inspectedMessage={
                inspectedMessage ||
                [...activeMessages]
                  .reverse()
                  .find((m) => m.role === 'assistant' && m.structured) ||
                null
              }
              onGoToAssistant={() => setActiveNav('assistant')}
              onSaveReport={handleSaveReport}
              isSaved={
                inspectedMessage ? savedMessageIds.has(inspectedMessage.id) : false
              }
            />
          )}

          {activeNav === 'reports' && (
            <SecurityReportsView
              t={t}
              reports={reports}
              onExportReport={(rep) =>
                downloadMarkdown(
                  `${rep.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'mana-guard-report'}.md`,
                  buildMarkdownFromReport(rep)
                )
              }
              onDeleteReport={handleDeleteReport}
            />
          )}

          {activeNav === 'knowledge' && (
            <KnowledgeCenterView
              t={t}
              filter={knowledgeFilter}
              onFilterChange={setKnowledgeFilter}
              onAskSpera={(prompt) => {
                setMessageInput(prompt);
                setActiveNav('assistant');
              }}
            />
          )}

          {activeNav === 'animation' && <AnimationStudioView t={t.animationStudio} />}

          {activeNav === 'history' && (
            <ConversationHistoryView
              t={t}
              conversations={conversations}
              onOpenConversation={handleOpenConversation}
              onDeleteConversation={handleDeleteConversation}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsPrivacyView
              t={t}
              language={language}
              onLanguageChange={handleLanguageChange}
              saveHistoryEnabled={saveHistoryEnabled}
              onToggleSaveHistory={handleToggleSaveHistory}
              user={user}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      <VoiceLivePanel
        open={voiceLiveOpen}
        onClose={() => setVoiceLiveOpen(false)}
        t={t}
        language={language}
        onSendTranscriptToComposer={(transcript) => {
          setMessageInput((prev) => (prev.trim() ? `${prev}\n\n${transcript}` : transcript));
          setActiveNav('assistant');
        }}
      />
    </div>
  );
}
