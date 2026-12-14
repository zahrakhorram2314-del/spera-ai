import type { AnalysisMode, AnimationScene, Language, RiskLevel } from '../types/spera';

export type KnowledgeTopicCategory = 'threats' | 'psychology' | 'habits';
export type KnowledgeScamType = 'phishing' | 'smishing' | 'impersonation' | 'malware';
export type KnowledgeFilter = 'all' | KnowledgeTopicCategory | KnowledgeScamType;

export interface KnowledgeArticle {
  id: string;
  category: KnowledgeTopicCategory;
  scamTypes: KnowledgeScamType[];
  title: string;
  summary: string;
  keySigns: string[];
  protectiveStep: string;
  promptExample: string;
}

export interface TranslationBundle {
  brandSubtitle: string;
  nav: {
    assistant: string;
    analysis: string;
    reports: string;
    knowledge: string;
    animation: string;
    history: string;
    settings: string;
  };
  sidebar: {
    newChat: string;
    searchPlaceholder: string;
    recentConversations: string;
    noConversations: string;
    ephemeralBadge: string;
    signInGoogle: string;
    signOut: string;
    accountSettings: string;
    privacyInfo: string;
    guestUser: string;
    localSessionOnly: string;
  };
  topbar: {
    share: string;
    sharedCopied: string;
    exportReport: string;
    settings: string;
    languageLabel: string;
  };
  welcome: {
    greeting: string;
    question: string;
    subtitle: string;
  };
  composer: {
    placeholder: string;
    urlPlaceholder: string;
    addUrl: string;
    hideUrl: string;
    attachFile: string;
    supportedFilesHint: string;
    clear: string;
    send: string;
    analyzing: string;
    privacyGuardNotice: string;
    sensitiveDetectedBanner: string;
    modeLabel: string;
    modes: Record<AnalysisMode, { label: string; hint: string }>;
  };
  shortcuts: Array<{
    id: string;
    label: string;
    prompt: string;
    mode: AnalysisMode;
    openUrlInput?: boolean;
  }>;
  featureCards: Array<{
    id: 'threats' | 'psychology' | 'habits';
    title: string;
    description: string;
  }>;
  analysis: {
    riskLabels: Record<RiskLevel, { label: string; summary: string }>;
    calmBannerTitle: string;
    calmDefaultMessage: string;
    calmTrustedSupport: string;
    whySuspicious: string;
    psychologicalTitle: string;
    observedIndicator: string;
    psychologicalEffect: string;
    safeVerification: string;
    technicalTitle: string;
    toggleTechnical: string;
    recommendedActions: string;
    preventionTitle: string;
    regionalContextTitle: string;
    clarifyingQuestions: string;
    uncertaintyTitle: string;
    documentSummaryTitle: string;
    groundedSourcesTitle: string;
    copyResponse: string;
    copied: string;
    saveReport: string;
    saved: string;
    inspectAnalysis: string;
    feedbackPrompt: string;
    feedbackYes: string;
    feedbackImprove: string;
    feedbackThanks: string;
    noAnalysisYetTitle: string;
    noAnalysisYetDesc: string;
    goToAssistant: string;
    evidenceOnlyNote: string;
  };
  breathing: {
    title: string;
    autoNoticeCritical: string;
    autoNoticeHighStress: string;
    autoNoticeCalm: string;
    manualNotice: string;
    whyItHelps: string;
    patterns: {
      extended_exhale: { label: string; subtitle: string };
      box_pause: { label: string; subtitle: string };
    };
    phases: {
      inhale: string;
      hold: string;
      exhale: string;
      rest: string;
      ready: string;
    };
    cycleLabel: string;
    ofLabel: string;
    start: string;
    pause: string;
    resume: string;
    restart: string;
    dismissToActions: string;
    openBreathing: string;
    completedTitle: string;
    completedBody: string;
    practiceAgain: string;
  };
  voiceCallAlert: {
    title: string;
    liveComposerNotice: string;
    points: string[];
  };
  reports: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    exportMarkdown: string;
    deleteReport: string;
    calmTagged: string;
  };
  knowledge: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterPhishing: string;
    filterSmishing: string;
    filterImpersonation: string;
    filterMalware: string;
    filterThreats: string;
    filterPsychology: string;
    filterHabits: string;
    scamTypeLabels: Record<KnowledgeScamType, string>;
    showingCount: string;
    guidesUnit: string;
    emptyFilter: string;
    keySigns: string;
    protectiveStep: string;
    askSpera: string;
    articles: KnowledgeArticle[];
  };
  history: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    openConversation: string;
    deleteConversation: string;
    messagesUnit: string;
  };
  settingsPrivacy: {
    title: string;
    subtitle: string;
    preferencesTitle: string;
    languageTitle: string;
    languageDesc: string;
    historyTitle: string;
    historyDesc: string;
    historySignedOutNote: string;
    accountTitle: string;
    signedInAs: string;
    trustCenterTitle: string;
    trustPoints: Array<{ title: string; body: string }>;
    neverShareTitle: string;
    neverShareItems: string[];
  };
  audioTools: {
    transcribeBtn: string;
    transcribeTitle: string;
    startMicTranscribe: string;
    stopMicTranscribe: string;
    uploadAudioFile: string;
    transcribingFile: string;
    connectingLiveMic: string;
    listeningLive: string;
    supportedAudioHint: string;
    livePreviewLabel: string;
    audioFileTooLarge: string;
    unsupportedAudioFormat: string;
    micPermissionError: string;
    voiceChatBtn: string;
    voiceChatTitle: string;
    voiceChatSubtitle: string;
    startVoiceCall: string;
    endVoiceCall: string;
    muteMic: string;
    unmuteMic: string;
    voiceSelectLabel: string;
    statusIdle: string;
    statusConnecting: string;
    statusListening: string;
    statusSpeaking: string;
    statusInterrupted: string;
    youLabel: string;
    speraLabel: string;
    emptyTranscriptHint: string;
    sendTextInCallPlaceholder: string;
    sendTextBtn: string;
    copyTranscriptToComposer: string;
    privacyCallNote: string;
    closePanel: string;
  };
  animationStudio: {
    title: string;
    subtitle: string;
    promptLabel: string;
    promptPlaceholder: string;
    createButton: string;
    downloadButton: string;
    promptHelp: string;
    localNotice: string;
    outputHint: string;
    sceneNames: Record<AnimationScene, string>;
    generatedMessage: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    brandSubtitle: 'AI Security Companion',
    nav: {
      assistant: 'AI Security Assistant',
      analysis: 'Threat Analysis',
      reports: 'Security Reports',
      knowledge: 'Knowledge Center',
      animation: 'Animation Studio',
      history: 'Conversation History',
      settings: 'Settings & Privacy',
    },
    sidebar: {
      newChat: 'New Chat',
      searchPlaceholder: 'Search conversations...',
      recentConversations: 'Conversations',
      noConversations: 'No saved conversations yet.',
      ephemeralBadge: 'Ephemeral session',
      signInGoogle: 'Sign in with Google',
      signOut: 'Sign out',
      accountSettings: 'Account settings',
      privacyInfo: 'Privacy & Trust',
      guestUser: 'Guest Session',
      localSessionOnly: 'Not synced to cloud',
    },
    topbar: {
      share: 'Share Summary',
      sharedCopied: 'Summary copied',
      exportReport: 'Export Report',
      settings: 'Settings',
      languageLabel: 'FA',
    },
    welcome: {
      greeting: "Hello, I'm Mana Guard.",
      question: 'How can I help protect you today?',
      subtitle:
        'Your calm and intelligent companion for understanding digital threats and making safer decisions.',
    },
    composer: {
      placeholder: 'Paste a suspicious message, describe a situation, or ask a security question...',
      urlPlaceholder: 'Paste URL for structural inspection (Mana Guard will not open or visit the link)...',
      addUrl: 'Add URL',
      hideUrl: 'Remove URL',
      attachFile: 'Attach file',
      supportedFilesHint: 'PDF, DOCX, XLSX, PPTX, TXT, or screenshot (max 12 MB)',
      clear: 'Clear',
      send: 'Analyze Safely',
      analyzing: 'Mana Guard is reviewing the evidence...',
      privacyGuardNotice:
        'Privacy reminder: Please never enter passwords, OTP codes, bank card numbers, CVVs, or recovery codes.',
      sensitiveDetectedBanner:
        'Possible sensitive credential or card-like pattern detected. Remove private secrets before sending whenever possible.',
      modeLabel: 'Analysis depth',
      modes: {
        standard: {
          label: 'Balanced',
          hint: 'Structured evidence & psychology check',
        },
        deep_thinking: {
          label: 'Deep Reasoning',
          hint: 'High-depth cognitive & technical audit',
        },
        fast_triage: {
          label: 'Fast Triage',
          hint: 'Low-latency initial safety assessment',
        },
        threat_intel: {
          label: 'Web Grounded',
          hint: 'Check public advisories via Google Search',
        },
        calm_advisor: {
          label: 'Calm Advisor',
          hint: 'Step-by-step recovery if you already acted',
        },
        siem_defense: {
          label: 'SIEM & Logs',
          hint: 'Analyze authorized logs, alerts & CVEs',
        },
        universal: {
          label: 'General Copilot',
          hint: 'Education, tech, strategy & problem-solving',
        },
      },
    },
    shortcuts: [
      {
        id: 'sms',
        label: 'Analyze Suspicious SMS',
        prompt:
          'I received this text message and I am unsure if it is legitimate. Please check for psychological manipulation and technical warning signs:\n\n[Paste SMS text here]',
        mode: 'standard',
      },
      {
        id: 'url',
        label: 'Check a Suspicious URL',
        prompt:
          'Please inspect the structure of this URL and explain any domain or impersonation indicators without assuming whether it is safe or malicious without live verification.',
        mode: 'standard',
        openUrlInput: true,
      },
      {
        id: 'email',
        label: 'Analyze a Phishing Email',
        prompt:
          'Please examine this email for phishing indicators, sender inconsistencies, and urgency tactics:\n\n[Paste email subject, sender display/address, and body here]',
        mode: 'deep_thinking',
      },
      {
        id: 'social',
        label: 'Understand Social Engineering',
        prompt:
          'Can you explain how attackers use false urgency, authority bias, and pretexting to pressure people into mistakes, and how I can pause and verify safely?',
        mode: 'standard',
      },
      {
        id: 'scammed',
        label: 'I May Have Been Scammed',
        prompt:
          'I think I may have clicked a suspicious link or shared information under pressure. Can you help me stay calm and walk through what to check first?',
        mode: 'calm_advisor',
      },
      {
        id: 'siem',
        label: 'Analyze SIEM / Auth Logs',
        prompt:
          'Please review these authorized security logs or SIEM alerts for authentication anomalies, IoCs, or CVE/CVSS risk prioritization (with sensitive tokens redacted):\n\n[Paste authorized log events, alert summary, or CVE details here]',
        mode: 'siem_defense',
      },
      {
        id: 'universal',
        label: 'General Problem & Learning',
        prompt:
          'Help me break down this topic or problem step by step, separating verified facts from assumptions:\n\n[Describe your question in tech, psychology, business, or learning here]',
        mode: 'universal',
      },
      {
        id: 'vishing',
        label: 'Suspicious Call / Voice Note',
        prompt:
          'I received an urgent phone call or voice message and I am unsure if it is legitimate. Please evaluate manipulation cues and missing context:\n\n[Describe who called, what they asked for, and any urgency or pressure used]',
        mode: 'standard',
      },
    ],
    featureCards: [
      {
        id: 'threats',
        title: 'Understand Threats',
        description: 'Learn how phishing, scams, and social engineering work.',
      },
      {
        id: 'psychology',
        title: 'Psychological Protection',
        description: 'Understand how manipulation techniques influence decisions.',
      },
      {
        id: 'habits',
        title: 'Security Knowledge',
        description: 'Explore practical cybersecurity guidance and safer digital habits.',
      },
    ],
    analysis: {
      riskLabels: {
        NONE: { label: 'GUIDANCE', summary: 'General educational or preventive guidance' },
        LOW: { label: 'LOW', summary: 'No significant warning indicators identified in available evidence' },
        SUSPICIOUS: { label: 'SUSPICIOUS', summary: 'Some concerning indicators detected — verify independently' },
        HIGH: { label: 'HIGH', summary: 'Multiple strong indicators of potential malicious activity' },
        CRITICAL: { label: 'CRITICAL', summary: 'Evidence suggests immediate protective action may be necessary' },
      },
      calmBannerTitle: 'Calm Advisor Mode Active',
      calmDefaultMessage:
        'Take a moment. Making a mistake under pressure does not mean you have failed. Let us focus on protecting your information, one step at a time.',
      calmTrustedSupport:
        'You do not have to handle this alone. Consider reaching out to a trusted family member, friend, or official support channel without sharing your passwords or PINs.',
      whySuspicious: 'Evidence & Observations',
      psychologicalTitle: 'Psychological Manipulation Analysis',
      observedIndicator: 'Observed Indicator',
      psychologicalEffect: 'Decision Impact',
      safeVerification: 'Safest Verification',
      technicalTitle: 'Technical Indicators',
      toggleTechnical: 'Technical details',
      recommendedActions: 'Recommended Protective Actions',
      preventionTitle: 'Prevention & What to Do If It Happens',
      regionalContextTitle: 'Language & Regional Guidance',
      clarifyingQuestions: 'Optional Clarifying Questions',
      uncertaintyTitle: 'Verification Scope & Uncertainty',
      documentSummaryTitle: 'Attached Document Findings',
      groundedSourcesTitle: 'Verified Web Sources (Google Search)',
      copyResponse: 'Copy',
      copied: 'Copied',
      saveReport: 'Save Report',
      saved: 'Saved',
      inspectAnalysis: 'Open in Threat Analysis',
      feedbackPrompt: 'Was this guidance helpful, clear, and accurate?',
      feedbackYes: 'Yes, helpful',
      feedbackImprove: 'Needs improvement',
      feedbackThanks: 'Thank you for your feedback.',
      noAnalysisYetTitle: 'No active threat analysis yet',
      noAnalysisYetDesc:
        'Submit a suspicious message, URL, or file in the AI Security Assistant to inspect structured risk indicators and psychological manipulation tactics here.',
      goToAssistant: 'Go to AI Security Assistant',
      evidenceOnlyNote:
        'Assessments reflect observable indicators in your input rather than a statistically validated probability score.',
    },
    breathing: {
      title: 'Calm Grounding Pause',
      autoNoticeCritical:
        'Critical threat indicators were detected. Pausing for 45 seconds helps clear urgency pressure before you take action.',
      autoNoticeHighStress:
        'High-stress social engineering pressure was detected. Slow down for a moment—scammers rely on rushed decisions.',
      autoNoticeCalm:
        'Take a steady breath first. You do not need to rush; we will contain this calmly step by step.',
      manualNotice:
        'Take a guided breathing pause to steady your focus before reviewing the details.',
      whyItHelps:
        'Longer exhales signal your nervous system to slow down, helping prevent panic-driven clicks or replies.',
      patterns: {
        extended_exhale: {
          label: '4-4-6 Calming',
          subtitle: 'Inhale 4s · Hold 4s · Exhale 6s',
        },
        box_pause: {
          label: '4-4-4-4 Box',
          subtitle: 'Even 4-second steady cadence',
        },
      },
      phases: {
        inhale: 'Breathe in slowly',
        hold: 'Hold gently',
        exhale: 'Exhale slowly',
        rest: 'Rest softly',
        ready: 'Ready when you are',
      },
      cycleLabel: 'Cycle',
      ofLabel: 'of',
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      restart: 'Restart',
      dismissToActions: 'Skip to protective actions',
      openBreathing: 'Take a 45s guided breath',
      completedTitle: 'Grounding pause complete',
      completedBody:
        'You have created space between the threat and your next move. Follow the prioritized actions below at your own pace.',
      practiceAgain: 'Repeat 3 cycles',
    },
    voiceCallAlert: {
      title: 'Voice & Call Threat Alert (Vishing / Audio Manipulation)',
      liveComposerNotice:
        'Suspicious call or voice request detected: hang up or pause, do not read passwords, OTPs, or banking details aloud, and verify via an independent official number.',
      points: [
        'Treat voice, tone, familiarity, caller ID, or claimed authority as unverified indicators—not proof of identity.',
        'Never share passwords, OTPs, banking details, or account access over a call or voice message, even under urgent pressure.',
        'End the call or pause, verify independently through an official channel, and check for manipulation or missing context. Mana Guard does not perform call tracing or unverified voice-cloning forensics.',
      ],
    },
    reports: {
      title: 'Security Reports',
      subtitle: 'Structured threat assessments saved from your consultations, ready to export.',
      emptyTitle: 'No saved security reports yet',
      emptyDesc: 'When Mana Guard analyzes a suspicious message, URL, or file, click "Save Report" to archive it here.',
      exportMarkdown: 'Export Markdown',
      deleteReport: 'Delete',
      calmTagged: 'Calm Advisor',
    },
    knowledge: {
      title: 'Knowledge Center',
      subtitle: 'Calm, accessible guides on social engineering tactics, cognitive biases, and practical digital protection.',
      filterAll: 'All Topics',
      filterPhishing: 'Phishing',
      filterSmishing: 'Smishing',
      filterImpersonation: 'Impersonation',
      filterMalware: 'Malware',
      filterThreats: 'Understand Threats',
      filterPsychology: 'Psychological Protection',
      filterHabits: 'Security Knowledge',
      scamTypeLabels: {
        phishing: 'Phishing',
        smishing: 'Smishing',
        impersonation: 'Impersonation',
        malware: 'Malware',
      },
      showingCount: 'Showing',
      guidesUnit: 'guides',
      emptyFilter: 'No guides match this category filter yet.',
      keySigns: 'What to watch for',
      protectiveStep: 'Safer habit',
      askSpera: 'Discuss with Mana Guard',
      articles: [
        {
          id: 'phishing-smishing',
          category: 'threats',
          scamTypes: ['phishing', 'smishing'],
          title: 'Phishing & Smishing (Email and SMS Deception)',
          summary:
            'Attackers craft messages that mimic banks, delivery services, or IT teams to steer you toward lookalike login pages or urgent phone callbacks.',
          keySigns: [
            'Generic greetings paired with urgent account suspension claims',
            'Links pointing to slightly misspelled or extra-hyphenated domains',
            'Requests to confirm passwords, card numbers, or one-time codes via a link',
          ],
          protectiveStep:
            'Never use the link inside an unexpected message. Open a new browser tab and navigate to the official site or call the number on the back of your card.',
          promptExample: 'Explain how to tell a legitimate bank SMS apart from a smishing attempt without clicking the link.',
        },
        {
          id: 'smishing-sms-traps',
          category: 'threats',
          scamTypes: ['smishing'],
          title: 'SMS Delivery, Toll & One-Time Code Traps',
          summary:
            'Smishing campaigns exploit short mobile screens where full URLs are truncated, mimicking parcel couriers, toll agencies, or bank OTP alerts.',
          keySigns: [
            'Shortened links or random country-code sender numbers claiming a missed package',
            'Unexpected "redelivery fee" requests asking for a debit or credit card',
            'Follow-up texts asking you to reply with a 6-digit verification code',
          ],
          protectiveStep:
            'Track deliveries only inside the merchant app or official courier website you open yourself—never from an unsolicited text link.',
          promptExample: 'What are the clearest warning signs of a fake parcel delivery SMS scam?',
        },
        {
          id: 'brand-support-impersonation',
          category: 'threats',
          scamTypes: ['impersonation'],
          title: 'Bank, IT Support & Authority Impersonation',
          summary:
            'Impersonators spoof caller IDs, corporate email signatures, or official logos to pose as fraud investigators, HR, or government officers.',
          keySigns: [
            'Claiming your account is under active investigation and telling you not to hang up',
            'Asking you to move funds to a "safe account" or pay a fine via gift cards or crypto',
            'Sender display name looks trusted while the underlying email address domain mismatches',
          ],
          protectiveStep:
            'End the call or leave the email unread, wait 60 seconds, and initiate contact yourself using an independently verified number.',
          promptExample: 'How can someone verify if a call claiming to be from a bank fraud department is genuine?',
        },
        {
          id: 'malware-attachments-apps',
          category: 'threats',
          scamTypes: ['malware'],
          title: 'Malicious Attachments, Fake Updates & Remote Access Apps',
          summary:
            'Malware scams lure users into opening macro-enabled invoices, fake browser update installers, or legitimate remote-desktop tools controlled by scammers.',
          keySigns: [
            'Unexpected .zip, .html, .apk, or .exe invoice/receipt attachments',
            'Popups claiming your browser or security software is out of date and needs an immediate download',
            'Support callers instructing you to install AnyDesk, TeamViewer, or an unknown mobile APK',
          ],
          protectiveStep:
            'Only install apps from official OS app stores or verified vendor settings menus, and never enable document macros for unsolicited files.',
          promptExample: 'Why do scammers ask victims to install remote desktop apps, and what should someone check if they already did?',
        },
        {
          id: 'authority-urgency',
          category: 'psychology',
          scamTypes: ['impersonation', 'phishing'],
          title: 'False Urgency & Authority Impersonation',
          summary:
            'Artificial countdowns ("within 15 minutes") trigger stress hormones that narrow attention, while impersonated authority figures discourage questioning.',
          keySigns: [
            'Demands for immediate action before you can verify with someone else',
            'Claims of legal action, police warrants, or immediate account closure',
            'Insistence on secrecy ("do not tell anyone while we resolve this")',
          ],
          protectiveStep:
            'Legitimate organizations allow time for independent verification. Pause for 60 seconds, breathe, and verify through a separate trusted channel.',
          promptExample: 'How do attackers combine authority bias and scarcity to bypass careful thinking?',
        },
        {
          id: 'trust-pretexting',
          category: 'psychology',
          scamTypes: ['impersonation'],
          title: 'Pretexting & Emotional Trust Exploitation',
          summary:
            'Instead of threatening you, pretexting builds a believable story—such as a helpful support agent, distressed acquaintance, or prize coordinator.',
          keySigns: [
            'Unsolicited "support" offering to fix a problem you never reported',
            'Requests to install remote-desktop tools or share screen-control access',
            'Appeals to sympathy, romance, or exclusive investment returns',
          ],
          protectiveStep:
            'Verify identity out-of-band using a previously known phone number or official app notification center.',
          promptExample: 'What are common signs of tech-support pretexting and remote access scams?',
        },
        {
          id: 'mfa-hygiene',
          category: 'habits',
          scamTypes: ['phishing', 'impersonation'],
          title: 'Protecting Accounts with Multi-Factor Verification',
          summary:
            'Strong, unique passwords paired with app-based authenticators or hardware security keys dramatically reduce the impact of leaked credentials.',
          keySigns: [
            'Unexpected MFA approval prompts you did not initiate',
            'Reusing the same password across email, banking, and shopping sites',
            'Calls asking you to read back a 6-digit SMS verification code',
          ],
          protectiveStep:
            'Never share an OTP or approve a login prompt you did not trigger yourself. Treat unexpected prompts as a sign to change that password.',
          promptExample: 'What should I do if I receive an unexpected two-factor authentication code?',
        },
        {
          id: 'url-literacy',
          category: 'threats',
          scamTypes: ['phishing'],
          title: 'Reading Domains Safely Without Clicking',
          summary:
            'Even when a link shows a padlock (HTTPS), it only means traffic is encrypted—not that the site owner is trustworthy.',
          keySigns: [
            'Trusted brand names placed in subdomains (e.g., bank-login.example-verify.com)',
            'Lookalike characters (homographs) or punycode starting with "xn--"',
            'Shortened URLs hiding the true destination host',
          ],
          protectiveStep:
            'Read the domain right before the first single slash ("/") from right to left to identify the true owning domain.',
          promptExample: 'Teach me how to read a complex URL from right to left to spot lookalike subdomains.',
        },
        {
          id: 'calm-recovery',
          category: 'habits',
          scamTypes: ['phishing', 'malware'],
          title: 'Calm First-Response Routine After a Mistake',
          summary:
            'Panic leads to rushed decisions. Containing exposure calmly—in the right priority order—limits potential harm.',
          keySigns: [
            'Realizing you entered a password on an unfamiliar lookalike page',
            'Noticing unknown active sessions or unfamiliar account recovery changes',
            'Sharing card details or installing an unverified app from a link',
          ],
          protectiveStep:
            'Prioritize in order: 1) Close the suspicious page, 2) Change passwords from a trusted device, 3) Sign out active sessions & contact your bank via official channels.',
          promptExample: 'Walk me through a calm checklist if someone entered their email password on a phishing page.',
        },
        {
          id: 'vishing-voice-manipulation',
          category: 'threats',
          scamTypes: ['impersonation'],
          title: 'Voice Calls, Vishing & Audio Impersonation',
          summary:
            'Callers or urgent voice notes may spoof caller IDs, exploit familiar-sounding tones, or pressure you to stay on the line while requesting codes or transfers.',
          keySigns: [
            'Claims that voice familiarity or caller ID proves who is calling',
            'Pressuring you to read back an OTP, password, or card details without hanging up',
            'Demanding secrecy or immediate action with missing verifiable context',
          ],
          protectiveStep:
            'Hang up or pause the voice note, and call back only via an official number you independently looked up—never treat voice or tone alone as verification.',
          promptExample: 'Someone called claiming urgency and asked for a verification code—how should I verify safely without trusting voice or caller ID?',
        },
      ],
    },
    history: {
      title: 'Conversation History',
      subtitle: 'Revisit, inspect, or remove your previous Mana Guard consultations.',
      emptyTitle: 'No saved conversations yet',
      emptyDesc: 'Start a conversation in the AI Security Assistant to see your history here.',
      openConversation: 'Open',
      deleteConversation: 'Delete',
      messagesUnit: 'messages',
    },
    settingsPrivacy: {
      title: 'Settings & Privacy Trust Center',
      subtitle: 'Manage your language, cloud persistence preferences, and review how Mana Guard handles your information.',
      preferencesTitle: 'Workspace Preferences',
      languageTitle: 'Interface & Analysis Language',
      languageDesc: 'Automatically adapts layout direction (LTR / RTL) and Mana Guard responses.',
      historyTitle: 'Save Conversations & Reports to Cloud',
      historyDesc:
        'When signed in with Google and enabled, your conversations and saved reports are persisted privately to your Firestore account. Disable this for ephemeral in-browser sessions only.',
      historySignedOutNote: 'Sign in with Google in the sidebar to enable private cloud persistence across sessions.',
      accountTitle: 'Account Session',
      signedInAs: 'Signed in as',
      trustCenterTitle: 'Privacy & Trust Principles',
      trustPoints: [
        {
          title: 'Data Minimization',
          body: 'Mana Guard only processes the message, URL string, or file you explicitly submit for analysis. No background inbox scanning or hidden tracking is performed.',
        },
        {
          title: 'Honest Handling & Storage Disclosure',
          body: 'Submitted inputs are sent securely to the server-side AI analysis endpoint. Cloud history is stored only when you are signed in and have history saving enabled—never claimed as zero-retention or end-to-end encrypted.',
        },
        {
          title: 'No Unverified Security Claims',
          body: 'Mana Guard never claims to have visited a suspicious link or verified domain reputation unless Google Search grounding returns actual public references.',
        },
        {
          title: 'Access Control',
          body: 'Cloud-saved conversations and reports are scoped strictly to your authenticated user ID with Firestore security rules.',
        },
      ],
      neverShareTitle: 'Sensitive Data You Should Never Submit',
      neverShareItems: [
        'Account passwords or passphrases',
        'One-Time Passwords (OTP) or SMS verification codes',
        'Full payment card numbers, CVV, or PIN codes',
        'Account recovery codes, private cryptographic keys, or API keys',
      ],
    },
    audioTools: {
      transcribeBtn: 'Transcribe Audio',
      transcribeTitle: 'Audio Transcription (Speech-to-Text)',
      startMicTranscribe: 'Dictate via Microphone',
      stopMicTranscribe: 'Stop Dictation',
      uploadAudioFile: 'Upload Audio File',
      transcribingFile: 'Transcribing audio file...',
      connectingLiveMic: 'Connecting live transcription...',
      listeningLive: 'Listening — speak clearly',
      supportedAudioHint: 'MP3, WAV, M4A, WEBM, OGG, AAC, or FLAC (max 12 MB)',
      livePreviewLabel: 'Live speech preview',
      audioFileTooLarge: 'Audio file exceeds 12 MB limit.',
      unsupportedAudioFormat:
        'Unsupported audio format. Please select MP3, WAV, M4A, WEBM, OGG, AAC, or FLAC.',
      micPermissionError:
        'Microphone access was denied or unavailable. Please allow microphone permission in your browser.',
      voiceChatBtn: 'Voice Call',
      voiceChatTitle: 'Mana Guard Live Voice Conversation',
      voiceChatSubtitle:
        'Real-time bidirectional voice support for calm security guidance and problem-solving.',
      startVoiceCall: 'Start Voice Session',
      endVoiceCall: 'End Session',
      muteMic: 'Mute Microphone',
      unmuteMic: 'Unmute Microphone',
      voiceSelectLabel: 'Assistant voice',
      statusIdle: 'Ready to connect',
      statusConnecting: 'Connecting to live voice...',
      statusListening: 'Listening live',
      statusSpeaking: 'Mana Guard is speaking',
      statusInterrupted: 'Paused for your voice',
      youLabel: 'You',
      speraLabel: 'Mana Guard',
      emptyTranscriptHint:
        'Start the voice session and speak naturally. Live transcripts of both sides will appear here.',
      sendTextInCallPlaceholder: 'Optional: type a note or link into the active call...',
      sendTextBtn: 'Send',
      copyTranscriptToComposer: 'Send Transcript to Analyzer',
      privacyCallNote:
        'Never speak passwords, OTP verification codes, or card numbers aloud during a voice session.',
      closePanel: 'Close voice panel',
    },
    animationStudio: {
      title: 'Animation Studio',
      subtitle: 'Turn a short idea into a downloadable animated SVG.',
      promptLabel: 'Describe the animation',
      promptPlaceholder: 'Try “a calm ocean at sunset” or “a glowing security shield”...',
      createButton: 'Create animation',
      downloadButton: 'Download animated SVG',
      promptHelp: 'Try: shield, ocean, flower, or stars. These built-in scenes run right in your browser.',
      localNotice: 'This studio uses preset SVG scenes and CSS animation. Your prompt stays in your browser; no AI or external API is used.',
      outputHint: 'SVG animations can be opened in a modern browser and embedded in websites.',
      sceneNames: {
        guardian: 'Guardian shield',
        ocean: 'Ocean waves',
        bloom: 'Blooming flower',
        cosmos: 'Orbiting stars',
      },
      generatedMessage: 'Animation ready',
    },
  },
  fa: {
    brandSubtitle: 'همراه هوشمند امنیت',
    nav: {
      assistant: 'دستیار امنیت هوشمند',
      analysis: 'تحلیل تهدید',
      reports: 'گزارش‌های امنیتی',
      knowledge: 'مرکز دانش',
      animation: 'استودیو انیمیشن',
      history: 'تاریخچه گفتگوها',
      settings: 'تنظیمات و حریم خصوصی',
    },
    sidebar: {
      newChat: 'گفتگوی جدید',
      searchPlaceholder: 'جستجو در گفتگوها...',
      recentConversations: 'گفتگوها',
      noConversations: 'هنوز گفتگویی ذخیره نشده است.',
      ephemeralBadge: 'نشست موقت',
      signInGoogle: 'ورود با گوگل',
      signOut: 'خروج از حساب',
      accountSettings: 'تنظیمات حساب',
      privacyInfo: 'حریم خصوصی و اعتماد',
      guestUser: 'نشست مهمان',
      localSessionOnly: 'بدون ذخیره ابری',
    },
    topbar: {
      share: 'اشتراک خلاصه',
      sharedCopied: 'خلاصه کپی شد',
      exportReport: 'خروجی گزارش',
      settings: 'تنظیمات',
      languageLabel: 'EN',
    },
    welcome: {
      greeting: 'سلام، من مانا گارد (Mana Guard) هستم.',
      question: 'امروز چطور می‌توانم از شما محافظت کنم؟',
      subtitle:
        'همراه آرام و هوشمند شما برای درک تهدیدهای دیجیتال و تصمیم‌گیری ایمن‌تر.',
    },
    composer: {
      placeholder: 'پیام مشکوک را جای‌گذاری کنید، موقعیت خود را توضیح دهید یا سؤال امنیتی بپرسید...',
      urlPlaceholder: 'لینک مشکوک را برای بررسی ساختاری وارد کنید (مانا گارد لینک را باز نمی‌کند)...',
      addUrl: 'افزودن لینک',
      hideUrl: 'حذف لینک',
      attachFile: 'پیوست فایل',
      supportedFilesHint: 'فایل‌های PDF، DOCX، XLSX، PPTX، TXT یا تصویر (حداکثر ۱۲ مگابایت)',
      clear: 'پاک کردن',
      send: 'بررسی ایمن',
      analyzing: 'مانا گارد در حال بررسی شواهد است...',
      privacyGuardNotice:
        'یادآوری حریم خصوصی: لطفاً هرگز رمز عبور، کد تایید پیامکی (OTP)، شماره کارت، CVV یا کدهای بازیابی را وارد نکنید.',
      sensitiveDetectedBanner:
        'الگوی احتمالی اطلاعات حساس (مانند شماره کارت یا رمز) شناسایی شد. در صورت امکان پیش از ارسال، داده‌های محرمانه را حذف کنید.',
      modeLabel: 'عمق تحلیل',
      modes: {
        standard: {
          label: 'متعادل',
          hint: 'تحلیل شواهد فنی و روان‌شناختی',
        },
        deep_thinking: {
          label: 'تفکر عمیق',
          hint: 'بررسی چندلایه و دقیق‌تر فریب شناختی',
        },
        fast_triage: {
          label: 'ارزیابی سریع',
          hint: 'پاسخ کم‌تأخیر برای بررسی اولیه',
        },
        threat_intel: {
          label: 'جستجوی وب',
          hint: 'بررسی هشدارهای عمومی با جستجوی گوگل',
        },
        calm_advisor: {
          label: 'مشاور آرام',
          hint: 'راهنمای قدم‌به‌قدم در صورت اقدام قبلی',
        },
        siem_defense: {
          label: 'دفاع و لاگ‌های SIEM',
          hint: 'تحلیل لاگ‌های مجاز، هشدارها و آسیب‌پذیری‌ها',
        },
        universal: {
          label: 'دستیار جامع',
          hint: 'آموزش، فناوری، راهبرد و حل مسئله',
        },
      },
    },
    shortcuts: [
      {
        id: 'sms',
        label: 'تحلیل پیامک مشکوک',
        prompt:
          'این پیامک را دریافت کرده‌ام و مطمئن نیستم معتبر است یا نه. لطفاً نشانه‌های فریب روان‌شناختی و خطاهای فنی آن را بررسی کن:\n\n[متن پیامک را اینجا وارد کنید]',
        mode: 'standard',
      },
      {
        id: 'url',
        label: 'بررسی لینک مشکوک',
        prompt:
          'لطفاً ساختار این نشانی اینترنتی را بررسی کن و نشانه‌های احتمالی جعل دامنه یا ابهام را بدون قضاوت قطعی توضیح بده.',
        mode: 'standard',
        openUrlInput: true,
      },
      {
        id: 'email',
        label: 'تحلیل ایمیل فیشینگ',
        prompt:
          'لطفاً این ایمیل را از نظر نشانه‌های فیشینگ، ناهماهنگی فرستنده و ایجاد فوریت کاذب بررسی کن:\n\n[عنوان، فرستنده و متن ایمیل را اینجا وارد کنید]',
        mode: 'deep_thinking',
      },
      {
        id: 'social',
        label: 'شناخت مهندسی اجتماعی',
        prompt:
          'توضیح بده مهاجمان چطور از فوریت کاذب، سوگیری اقتدار و بهانه‌سازی برای تحت فشار گذاشتن افراد استفاده می‌کنند و چطور باید با آرامش راستی‌آزمایی کرد؟',
        mode: 'standard',
      },
      {
        id: 'scammed',
        label: 'احتمالاً فریب خورده‌ام',
        prompt:
          'فکر می‌کنم ممکن است تحت فشار روی یک لینک مشکوک کلیک کرده باشم یا اطلاعاتی وارد کرده باشم. لطفاً کمک کن با آرامش قدم‌های اولیه را بردارم.',
        mode: 'calm_advisor',
      },
      {
        id: 'siem',
        label: 'تحلیل لاگ‌های امنیتی و SIEM',
        prompt:
          'لطفاً این لاگ‌های مجاز احراز هویت یا هشدارهای SIEM را از نظر ناهنجاری‌های دسترسی، شاخص‌های نفوذ (IoC) یا اولویت‌بندی CVE/CVSS بررسی کن (اطلاعات محرمانه حذف شده است):\n\n[خلاصه رویداد، لاگ مجاز یا جزئیات هشدار را اینجا وارد کنید]',
        mode: 'siem_defense',
      },
      {
        id: 'universal',
        label: 'حل مسئله و یادگیری جامع',
        prompt:
          'کمک کن این موضوع یا مسئله را مرحله‌به‌مرحله بررسی کنیم و داده‌های معتبر را از فرضیه‌ها جدا کنیم:\n\n[پرسش خود را در زمینه فناوری، روان‌شناسی، کسب‌وکار یا آموزش اینجا بنویسید]',
        mode: 'universal',
      },
      {
        id: 'vishing',
        label: 'تماس یا پیام صوتی مشکوک',
        prompt:
          'یک تماس تلفنی یا پیام صوتی فوری دریافت کرده‌ام و مطمئن نیستم معتبر است یا نه. لطفاً نشانه‌های فریب و اطلاعات گمشده آن را بررسی کن:\n\n[توضیح دهید تماس‌گیرنده چه ادعایی داشت، چه درخواستی کرد و چه فشاری وارد شد]',
        mode: 'standard',
      },
    ],
    featureCards: [
      {
        id: 'threats',
        title: 'درک تهدیدها',
        description: 'بیاموزید فیشینگ، کلاهبرداری و مهندسی اجتماعی چگونه عمل می‌کنند.',
      },
      {
        id: 'psychology',
        title: 'محافظت روان‌شناختی',
        description: 'بفهمید تکنیک‌های دستکاری ذهنی چگونه بر تصمیم‌گیری اثر می‌گذارند.',
      },
      {
        id: 'habits',
        title: 'دانش امنیت',
        description: 'راهکارهای عملی امنیت سایبری و عادت‌های دیجیتال ایمن‌تر را کاوش کنید.',
      },
    ],
    analysis: {
      riskLabels: {
        NONE: { label: 'راهنمایی', summary: 'توضیح آموزشی یا پیشگیرانه عمومی' },
        LOW: { label: 'کم‌خطر', summary: 'در شواهد موجود نشانه هشدار معناداری دیده نشد' },
        SUSPICIOUS: { label: 'مشکوک', summary: 'نشانه‌هایی نیازمند راستی‌آزمایی مستقل مشاهده شد' },
        HIGH: { label: 'پرخطر', summary: 'نشانه‌های متعدد و قوی از احتمال فریب یا سوءاستفاده' },
        CRITICAL: { label: 'بحرانی', summary: 'شواهد نشان می‌دهد اقدام محافظتی فوری ممکن است لازم باشد' },
      },
      calmBannerTitle: 'حالت مشاور آرام فعال است',
      calmDefaultMessage:
        'یک لحظه نفس عمیق بکشید. اشتباه کردن تحت فشار و استرس به معنای ضعف یا شکست شما نیست. بیایید با آرامش و قدم‌به‌قدم از اطلاعات شما محافظت کنیم.',
      calmTrustedSupport:
        'لازم نیست به تنهایی با این موضوع روبه‌رو شوید. می‌توانید با یک عضو مورد اعتماد خانواده، دوست آگاه یا پشتیبانی رسمی سرویس تماس بگیرید—بدون آنکه رمزها یا کدهای محرمانه را فاش کنید.',
      whySuspicious: 'شواهد و مشاهدات',
      psychologicalTitle: 'تحلیل دستکاری روان‌شناختی',
      observedIndicator: 'نشانه مشاهده‌شده',
      psychologicalEffect: 'اثر بر تصمیم‌گیری',
      safeVerification: 'ایمن‌ترین راه راستی‌آزمایی',
      technicalTitle: 'نشانه‌های فنی',
      toggleTechnical: 'جزئیات فنی',
      recommendedActions: 'اقدامات محافظتی پیشنهادی',
      preventionTitle: 'پیشگیری و آموزش اقدام هنگام وقوع',
      regionalContextTitle: 'راهنمای متناسب با زبان و منطقه احتمالی',
      clarifyingQuestions: 'پرسش‌های تکمیلی اختیاری',
      uncertaintyTitle: 'محدوده بررسی و عدم قطعیت',
      documentSummaryTitle: 'یافته‌های فایل پیوست‌شده',
      groundedSourcesTitle: 'منابع وب تاییدشده (جستجوی گوگل)',
      copyResponse: 'کپی',
      copied: 'کپی شد',
      saveReport: 'ذخیره گزارش',
      saved: 'ذخیره شد',
      inspectAnalysis: 'مشاهده در تحلیل تهدید',
      feedbackPrompt: 'آیا این راهنمایی مفید، شفاف و دقیق بود؟',
      feedbackYes: 'بله، مفید بود',
      feedbackImprove: 'نیاز به بهبود',
      feedbackThanks: 'سپاسگزارم؛ بازخورد شما ثبت شد.',
      noAnalysisYetTitle: 'هنوز تحلیلی ثبت نشده است',
      noAnalysisYetDesc:
        'در دستیار امنیت هوشمند یک پیام مشکوک، لینک یا فایل ارسال کنید تا جزئیات ریسک، نشانه‌های فنی و تحلیل روان‌شناختی آن اینجا نمایش داده شود.',
      goToAssistant: 'رفتن به دستیار امنیت',
      evidenceOnlyNote:
        'این ارزیابی بر پایه شواهد قابل مشاهده در ورودی شماست و یک احتمال آماری قطعی نیست.',
    },
    breathing: {
      title: 'مکث تنفس آرام‌بخش',
      autoNoticeCritical:
        'نشانه‌های تهدید بحرانی شناسایی شد. ۴۵ ثانیه مکث و تنفس آرام کمک می‌کند پیش از هر اقدامی بر فشار روانی مسلط شوید.',
      autoNoticeHighStress:
        'فشار بالای مهندسی اجتماعی و فوریت کاذب دیده شد. لحظه‌ای آهسته نفس بکشید؛ فریبکاران روی تصمیم‌های شتاب‌زده حساب می‌کنند.',
      autoNoticeCalm:
        'ابتدا یک نفس عمیق و آرام بکشید. نیازی به عجله نیست؛ قدم‌به‌قدم موضوع را مهار می‌کنیم.',
      manualNotice:
        'پیش از بررسی جزئیات، با یک تمرین کوتاه تنفس هدایت‌شده تمرکز خود را بازیابی کنید.',
      whyItHelps:
        'بازدم طولانی‌تر به سیستم عصبی پیام آرامش می‌دهد و از واکنش‌های عجولانه جلوگیری می‌کند.',
      patterns: {
        extended_exhale: {
          label: 'آرام‌سازی ۴-۴-۶',
          subtitle: 'دم ۴ ثانیه · مکث ۴ ثانیه · بازدم ۶ ثانیه',
        },
        box_pause: {
          label: 'تنفس مربعی ۴-۴-۴-۴',
          subtitle: 'ریتم یکنواخت ۴ ثانیه‌ای',
        },
      },
      phases: {
        inhale: 'آرام نفس بکشید (دم)',
        hold: 'به‌آرامی نگه دارید',
        exhale: 'آهسته بیرون بدهید (بازدم)',
        rest: 'مکث آرام',
        ready: 'آماده شروع',
      },
      cycleLabel: 'چرخه',
      ofLabel: 'از',
      start: 'شروع',
      pause: 'توقف موقت',
      resume: 'ادامه',
      restart: 'شروع مجدد',
      dismissToActions: 'مشاهده مستقیم اقدامات حفاظتی',
      openBreathing: 'تمرین تنفس آرام ۴۵ ثانیه‌ای',
      completedTitle: 'مکث آرام‌سازی کامل شد',
      completedBody:
        'بین پیام فشارزا و تصمیم بعدی خود فاصله ایمن ایجاد کردید. اکنون با آرامش گام‌های اولویت‌بندی‌شده زیر را دنبال کنید.',
      practiceAgain: 'تکرار ۳ چرخه',
    },
    voiceCallAlert: {
      title: 'هشدار تهدید تماس و پیام صوتی (ویشینگ / دستکاری صدا)',
      liveComposerNotice:
        'گزارش تماس یا درخواست صوتی مشکوک شناسایی شد: تماس را قطع کنید یا مکث کنید، رمز عبور، کد پیامکی (OTP) یا اطلاعات بانکی را تلفنی بیان نکنید و از مسیر رسمی راستی‌آزمایی کنید.',
      points: [
        'صدا، لحن، آشنا بودن صدا، شماره نمایش‌داده‌شده (Caller ID) یا ادعای مقام رسمی، نشانه تاییدنشده هستند و هرگز مدرک قطعی هویت محسوب نمی‌شوند.',
        'حتی تحت فشار یا فوریت شدید، هرگز رمز عبور، کدهای یک‌بارمصرف (OTP)، اطلاعات بانکی یا دسترسی حساب را از طریق تماس تلفنی یا پیام صوتی به اشتراک نگذارید.',
        'تماس را پایان دهید یا مکث کنید، از طریق یک کانال رسمی و مستقل راستی‌آزمایی انجام دهید و نشانه‌های دستکاری یا ابهام را بررسی کنید؛ مانا گارد بدون ابزار تاییدشده ادعای ردیابی تماس یا تشخیص جعل/شبیه‌سازی صدا نمی‌کند.',
      ],
    },
    reports: {
      title: 'گزارش‌های امنیتی',
      subtitle: 'ارزیابی‌های ساختاریافته ذخیره‌شده از گفتگوهای شما با قابلیت دریافت خروجی.',
      emptyTitle: 'هنوز گزارش امنیتی ذخیره نشده است',
      emptyDesc: 'پس از تحلیل یک پیام، لینک یا فایل توسط مانا گارد، روی «ذخیره گزارش» کلیک کنید.',
      exportMarkdown: 'خروجی Markdown',
      deleteReport: 'حذف',
      calmTagged: 'مشاور آرام',
    },
    knowledge: {
      title: 'مرکز دانش امنیت',
      subtitle: 'راهنماهای آرام و کاربردی درباره تاکتیک‌های مهندسی اجتماعی، سوگیری‌های شناختی و عادت‌های ایمن.',
      filterAll: 'همه موضوعات',
      filterPhishing: 'فیشینگ',
      filterSmishing: 'اسمیـشـینگ (پیامکی)',
      filterImpersonation: 'جعل هویت',
      filterMalware: 'بدافزار',
      filterThreats: 'درک تهدیدها',
      filterPsychology: 'محافظت روان‌شناختی',
      filterHabits: 'دانش امنیت',
      scamTypeLabels: {
        phishing: 'فیشینگ',
        smishing: 'اسمیـشـینگ',
        impersonation: 'جعل هویت',
        malware: 'بدافزار',
      },
      showingCount: 'نمایش',
      guidesUnit: 'راهنما',
      emptyFilter: 'هنوز راهنمایی در این دسته‌بندی ثبت نشده است.',
      keySigns: 'نشانه‌های کلیدی',
      protectiveStep: 'عادت ایمن‌تر',
      askSpera: 'گفتگو با مانا گارد',
      articles: [
        {
          id: 'phishing-smishing',
          category: 'threats',
          scamTypes: ['phishing', 'smishing'],
          title: 'فیشینگ و اسمیـشـینگ (فریب در ایمیل و پیامک)',
          summary:
            'مهاجمان با شبیه‌سازی ظاهر بانک‌ها، پست یا پشتیبانی فنی تلاش می‌کنند شما را به صفحات جعلی ورود هدایت کنند.',
          keySigns: [
            'وعده مسدودی حساب یا دریافت جایزه همراه با ضرب‌الاجل کوتاه',
            'لینک‌هایی با املای نزدیک به نام اصلی یا زیردامنه‌های غیرعادی',
            'درخواست ورود رمز، اطلاعات کارت یا کد پیامکی از طریق لینک',
          ],
          protectiveStep:
            'هرگز از لینک داخل پیامک یا ایمیل غیرمنتظره استفاده نکنید؛ نشانی رسمی را مستقیماً در مرورگر وارد کنید.',
          promptExample: 'چطور می‌توان پیامک واقعی بانک را از پیامک فیشینگ بدون کلیک روی لینک تشخیص داد؟',
        },
        {
          id: 'smishing-sms-traps',
          category: 'threats',
          scamTypes: ['smishing'],
          title: 'تله‌های پیامکی مرسوله، عوارض و کد یک‌بارمصرف',
          summary:
            'حملات اسمیـشـینگ از صفحه کوچک موبایل بهره می‌برند که نشانی کامل لینک در آن دیده نمی‌شود و با نام پست، بانک یا ابلاغیه ارسال می‌شوند.',
          keySigns: [
            'پیامک از شماره شخصی یا لینک کوتاه‌شده با ادعای «بسته پستی معوق»',
            'درخواست مبلغ جزئی برای «ترخیص یا آدرس‌دهی مجدد» با هدف سرقت اطلاعات کارت',
            'پیام‌های تکمیلی که می‌خواهند کد تایید ۶ رقمی پیامکی را بازگو یا ارسال کنید',
          ],
          protectiveStep:
            'وضعیت مرسوله‌ها را فقط از درون اپلیکیشن رسمی یا سایت مرجعی که خودتان باز کرده‌اید پیگیری کنید.',
          promptExample: 'واضح‌ترین نشانه‌های پیامک جعلی مرسوله پستی یا ابلاغیه قضایی چیست؟',
        },
        {
          id: 'brand-support-impersonation',
          category: 'threats',
          scamTypes: ['impersonation'],
          title: 'جعل هویت بانک، پشتیبانی فنی و نهادهای رسمی',
          summary:
            'جاعلان با شبیه‌سازی شماره تماس، امضای سازمانی یا نام برندها خود را کارشناس امنیت، پشتیبانی یا مامور قانونی جا می‌زنند.',
          keySigns: [
            'ادعای بررسی پرونده فوری و اصرار بر اینکه تماس را قطع نکنید یا به کسی نگویید',
            'درخواست انتقال وجه به «حساب امن» یا پرداخت جریمه از مسیرهای غیررسمی',
            'تفاوت دامنه واقعی ایمیل فرستنده با نام نمایشی سازمانی',
          ],
          protectiveStep:
            'تماس را ببندید، یک دقیقه مکث کنید و خودتان با شماره رسمی پشت کارت یا سایت اصلی سرویس تماس بگیرید.',
          promptExample: 'چطور بفهمیم تماس یا ایمیلی که خود را بخش امنیت بانک معرفی می‌کند واقعی است یا جعلی؟',
        },
        {
          id: 'malware-attachments-apps',
          category: 'threats',
          scamTypes: ['malware'],
          title: 'فایل‌های پیوست آلوده، به‌روزرسانی جعلی و کنترل از راه دور',
          summary:
            'کلاهبرداران کاربران را به باز کردن فاکتورهای مشکوک، دانلود نسخه جعلی مرورگر یا نصب برنامه‌های دسترسی از راه دور ترغیب می‌کنند.',
          keySigns: [
            'پیوست‌های غیرمنتظره با پسوندهایی مانند ‎.zip، ‎.html، ‎.apk یا ‎.exe با عنوان فاکتور یا شکواییه',
            'هشدارهای ناگهانی در صفحات وب مبنی بر قدیمی بودن مرورگر و اجبار به دانلود فایل',
            'درخواست نصب ابزارهای کنترل صفحه (مانند AnyDesk یا TeamViewer) توسط تماس‌های مشکوک',
          ],
          protectiveStep:
            'نرم‌افزارها را فقط از فروشگاه‌های رسمی سیستم‌عامل نصب کنید و ماکروی فایل‌های ناشناس را هرگز فعال نکنید.',
          promptExample: 'چرا کلاهبرداران درخواست نصب برنامه کنترل از راه دور می‌دهند و در صورت نصب چه باید کرد؟',
        },
        {
          id: 'authority-urgency',
          category: 'psychology',
          scamTypes: ['impersonation', 'phishing'],
          title: 'فوریت کاذب و سوگیری اقتدار',
          summary:
            'ضرب‌الاجل‌های مصنوعی («فقط ۱۰ دقیقه فرصت دارید») زمان بررسی منطقی را کاهش می‌دهند و ادعای مقام رسمی تردید را سرکوب می‌کند.',
          keySigns: [
            'فشار برای تصمیم‌گیری فوری پیش از مشورت با دیگران',
            'تهدید به شکایت قضایی، جریمه یا بسته شدن ناگهانی حساب',
            'اصرار بر پنهان‌کاری و قطع نکردن تماس',
          ],
          protectiveStep:
            'نهادهای معتبر به شما فرصت راستی‌آزمایی مستقل می‌دهند. مکث کنید و از مسیر رسمی پیگیری کنید.',
          promptExample: 'مهاجمان چطور از ترکیب فوریت کاذب و ترس برای عبور از تفکر منطقی استفاده می‌کنند؟',
        },
        {
          id: 'trust-pretexting',
          category: 'psychology',
          scamTypes: ['impersonation'],
          title: 'بهانه‌سازی (Pretexting) و سوءاستفاده از اعتماد',
          summary:
            'در این روش به‌جای تهدید، داستانی قانع‌کننده مانند کارشناس پشتیبانی دلسوز یا آشنای نیازمند کمک ساخته می‌شود.',
          keySigns: [
            'تماس یا پیام ناخواسته برای حل مشکلی که گزارش نکرده‌اید',
            'درخواست نصب برنامه کنترل از راه دور روی گوشی یا کامپیوتر',
            'درخواست کمک مالی فوری یا پیشنهاد سودهای غیرواقعی',
          ],
          protectiveStep:
            'هویت فرد را از طریق کانال شناخته‌شده قبلی یا شماره رسمی سازمان راستی‌آزمایی کنید.',
          promptExample: 'نشانه‌های رایج کلاهبرداری با پوشش پشتیبانی فنی چیست؟',
        },
        {
          id: 'mfa-hygiene',
          category: 'habits',
          scamTypes: ['phishing', 'impersonation'],
          title: 'محافظت از حساب‌ها با تایید دو مرحله‌ای',
          summary:
            'استفاده از رمزهای یکتا همراه با اپلیکیشن‌های احراز هویت، خطر دسترسی غیرمجاز را به‌طور چشمگیری کاهش می‌دهد.',
          keySigns: [
            'دریافت کد ورود یا اعلان تایید زمانی که خودتان وارد نشده‌اید',
            'استفاده از یک رمز مشترک در چندین سرویس مختلف',
            'تماس‌هایی که کد پیامکی ۶ رقمی را از شما می‌پرسند',
          ],
          protectiveStep:
            'کدهای یک‌بارمصرف هرگز برای پشتیبانی تلفنی نیستند؛ در صورت دریافت اعلان ناخواسته رمز آن حساب را تغییر دهید.',
          promptExample: 'اگر کد تایید دو مرحله‌ای بدون درخواست خودم برایم آمد چه کار کنم؟',
        },
        {
          id: 'url-literacy',
          category: 'threats',
          scamTypes: ['phishing'],
          title: 'خواندن ایمن نشانی اینترنتی بدون کلیک',
          summary:
            'وجود قفل HTTPS تنها رمزنگاری ارتباط را نشان می‌دهد و به معنای معتبر بودن صاحب وب‌سایت نیست.',
          keySigns: [
            'قرار دادن نام برند معتبر در زیردامنه پیش از دامنه اصلی',
            'کاراکترهای مشابه یا پیشوند xn-- در دامنه',
            'لینک‌های کوتاه‌شده که مقصد نهایی را پنهان می‌کنند',
          ],
          protectiveStep:
            'بخش پیش از اولین اسلش (/) را از راست به چپ بخوانید تا دامنه اصلی مالک سایت مشخص شود.',
          promptExample: 'یاد بده چطور یک لینک طولانی را از راست به چپ بخوانم تا دامنه جعلی را تشخیص دهم.',
        },
        {
          id: 'calm-recovery',
          category: 'habits',
          scamTypes: ['phishing', 'malware'],
          title: 'روال واکنش آرام پس از یک اشتباه',
          summary:
            'وحشت باعث تصمیم‌های شتاب‌زده می‌شود؛ مهار آرام و اولویت‌بندی‌شده، آسیب احتمالی را محدود می‌کند.',
          keySigns: [
            'متوجه شدن ورود رمز در یک صفحه مشکوک',
            'مشاهده نشست‌های فعال ناشناس در تنظیمات حساب',
            'وارد کردن اطلاعات بانکی یا نصب فایل ناشناس',
          ],
          protectiveStep:
            'به ترتیب عمل کنید: ۱) بستن صفحه، ۲) تغییر رمز از دستگاه امن، ۳) خروج نشست‌های ناشناس و تماس با بانک از شماره رسمی.',
          promptExample: 'اگر کسی رمز ایمیل خود را در صفحه فیشینگ وارد کرده باشد، اولین قدم‌های آرام چیست؟',
        },
        {
          id: 'vishing-voice-manipulation',
          category: 'threats',
          scamTypes: ['impersonation'],
          title: 'تهدیدهای تماس تلفنی، ویشینگ و دستکاری صدا',
          summary:
            'در حملات ویشینگ یا پیام‌های صوتی فوری، مهاجمان ممکن است شماره تماس را جعل کنند، از لحن آشنا یا مقتدر بهره ببرند و بخواهند بدون قطع تماس کد یا اطلاعات بدهید.',
          keySigns: [
            'تکیه بر شباهت صدا یا شماره نمایش‌داده‌شده به‌عنوان دلیل کافی برای اعتماد',
            'فشار برای خواندن کد پیامکی (OTP)، رمز عبور یا اطلاعات کارت پشت تلفن',
            'درخواست اقدام فوری با پنهان‌کاری و نبود جزئیات قابل راستی‌آزمایی',
          ],
          protectiveStep:
            'تماس را قطع کنید یا پیام صوتی را متوقف کنید و فقط با شماره رسمی که خودتان مستقلاً پیدا کرده‌اید تماس بگیرید؛ صدا یا لحن به‌تنهایی مدرک هویت نیست.',
          promptExample: 'فردی با تماس تلفنی و فوریت درخواست کد تایید کرده است؛ چطور بدون اعتماد به صدا یا شماره تماس، ایمن راستی‌آزمایی کنم؟',
        },
      ],
    },
    history: {
      title: 'تاریخچه گفتگوها',
      subtitle: 'گفتگوهای قبلی خود با مانا گارد را مرور، بازیابی یا حذف کنید.',
      emptyTitle: 'هنوز گفتگویی ثبت نشده است',
      emptyDesc: 'در دستیار امنیت هوشمند یک گفتگو آغاز کنید تا اینجا نمایش داده شود.',
      openConversation: 'باز کردن',
      deleteConversation: 'حذف',
      messagesUnit: 'پیام',
    },
    settingsPrivacy: {
      title: 'تنظیمات و مرکز اعتماد و حریم خصوصی',
      subtitle: 'تنظیمات زبان، ذخیره ابری و اصول شفافیت حریم خصوصی مانا گارد را مدیریت کنید.',
      preferencesTitle: 'تنظیمات محیط کار',
      languageTitle: 'زبان رابط کاربری و تحلیل',
      languageDesc: 'جهت صفحه (راست‌به‌چپ / چپ‌به‌راست) و زبان پاسخ‌های مانا گارد را تنظیم می‌کند.',
      historyTitle: 'ذخیره گفتگوها و گزارش‌ها در حساب ابری',
      historyDesc:
        'در صورت ورود با گوگل و فعال بودن این گزینه، گفتگوها و گزارش‌ها در فضای اختصاصی شما ذخیره می‌شوند. برای نشست‌های موقت می‌توانید آن را خاموش کنید.',
      historySignedOutNote: 'برای فعال‌سازی همگام‌سازی ابری، از نوار کناری با گوگل وارد شوید.',
      accountTitle: 'وضعیت حساب کاربری',
      signedInAs: 'وارد شده با',
      trustCenterTitle: 'اصول حریم خصوصی و شفافیت',
      trustPoints: [
        {
          title: 'کمینه‌سازی داده',
          body: 'مانا گارد فقط پیام، نشانی یا فایلی را پردازش می‌کند که خودتان برای تحلیل ارسال می‌کنید؛ هیچ اسکن پنهان یا جمع‌آوری اضافی انجام نمی‌شود.',
        },
        {
          title: 'شفافیت در پردازش و نگهداری',
          body: 'ورودی‌های شما برای تحلیل به سرویس هوش مصنوعی سمت سرور ارسال می‌شوند. تاریخچه ابری فقط در صورت ورود و رضایت شما ذخیره می‌شود و ادعای رمزنگاری سرتاسری یا عدم نگهداری غیرواقعی مطرح نمی‌شود.',
        },
        {
          title: 'پرهیز از ادعاهای تاییدنشده',
          body: 'مانا گارد هرگز بدون ابزار واقعی ادعا نمی‌کند لینک مشکوکی را باز کرده یا اعتبار دامنه را به صورت زنده استعلام گرفته است.',
        },
        {
          title: 'کنترل دسترسی اختصاصی',
          body: 'تمامی گفتگوها و گزارش‌های ذخیره‌شده با قوانین امنیتی Firestore منحصراً به شناسه کاربری شما محدود هستند.',
        },
      ],
      neverShareTitle: 'اطلاعات محرمانه‌ای که نباید ارسال کنید',
      neverShareItems: [
        'رمزهای عبور حساب‌های کاربری',
        'کدهای یک‌بارمصرف (OTP) و کدهای پیامکی تایید',
        'شماره کامل کارت بانکی، کد CVV و رمز دوم',
        'کدهای بازیابی حساب، کلیدهای خصوصی و کلیدهای API',
      ],
    },
    audioTools: {
      transcribeBtn: 'تبدیل صدا به متن',
      transcribeTitle: 'رونویسی صدا به متن (زنده یا فایل صوتی)',
      startMicTranscribe: 'گفتار زنده با میکروفون',
      stopMicTranscribe: 'توقف ضبط زنده',
      uploadAudioFile: 'بارگذاری فایل صوتی',
      transcribingFile: 'در حال تبدیل فایل صوتی به متن...',
      connectingLiveMic: 'در حال اتصال رونویسی زنده...',
      listeningLive: 'در حال شنیدن — واضح صحبت کنید',
      supportedAudioHint: 'فرمت‌های MP3، WAV، M4A، WEBM، OGG، AAC یا FLAC (حداکثر ۱۲ مگابایت)',
      livePreviewLabel: 'پیش‌نمایش گفتار زنده',
      audioFileTooLarge: 'حجم فایل صوتی بیش از ۱۲ مگابایت است.',
      unsupportedAudioFormat:
        'فرمت صوتی پشتیبانی نمی‌شود. لطفاً فایل MP3، WAV، M4A، WEBM، OGG، AAC یا FLAC انتخاب کنید.',
      micPermissionError:
        'دسترسی به میکروفون تایید نشد یا در دسترس نیست. لطفاً مجوز میکروفون را در مرورگر فعال کنید.',
      voiceChatBtn: 'گفتگوی صوتی زنده',
      voiceChatTitle: 'مکالمه صوتی زنده با مانا گارد',
      voiceChatSubtitle:
        'پشتیبانی صوتی دوجانبه و هم‌زمان برای راهنمایی آرام امنیتی و حل مسئله.',
      startVoiceCall: 'شروع مکالمه صوتی',
      endVoiceCall: 'پایان مکالمه',
      muteMic: 'قطع میکروفون',
      unmuteMic: 'وصل میکروفون',
      voiceSelectLabel: 'صدای دستیار',
      statusIdle: 'آماده اتصال',
      statusConnecting: 'در حال اتصال به گفتگوی زنده...',
      statusListening: 'در حال شنیدن صدای شما',
      statusSpeaking: 'مانا گارد در حال پاسخ‌گویی است',
      statusInterrupted: 'پاسخ متوقف شد تا بشنود',
      youLabel: 'شما',
      speraLabel: 'مانا گارد',
      emptyTranscriptHint:
        'مکالمه صوتی را شروع کنید و طبیعی صحبت کنید؛ متن هم‌زمان هر دو طرف اینجا نمایش داده می‌شود.',
      sendTextInCallPlaceholder: 'اختیاری: متنی را حین مکالمه ارسال کنید...',
      sendTextBtn: 'ارسال',
      copyTranscriptToComposer: 'ارسال متن گفتگو به تحلیلگر',
      privacyCallNote:
        'هرگز رمز عبور، کد تایید پیامکی (OTP) یا شماره کارت را در مکالمه صوتی بیان نکنید.',
      closePanel: 'بستن پنجره مکالمه صوتی',
    },
    animationStudio: {
      title: 'استودیو انیمیشن',
      subtitle: 'ایده‌ای کوتاه را به یک فایل SVG متحرک و قابل دانلود تبدیل کنید.',
      promptLabel: 'انیمیشن را توصیف کنید',
      promptPlaceholder: 'مثلاً «اقیانوس آرام هنگام غروب» یا «سپر امنیتی درخشان»...',
      createButton: 'ساخت انیمیشن',
      downloadButton: 'دانلود SVG متحرک',
      promptHelp: 'پیشنهادها: سپر، دریا، گل یا ستاره. این صحنه‌های آماده مستقیماً در مرورگر اجرا می‌شوند.',
      localNotice: 'این استودیو از صحنه‌های SVG و انیمیشن CSS آماده استفاده می‌کند. توضیحات شما در مرورگر می‌ماند و هیچ API خارجی یا هوش مصنوعی استفاده نمی‌شود.',
      outputHint: 'فایل SVG متحرک را می‌توان در مرورگرهای جدید باز یا در وب‌سایت‌ها جاسازی کرد.',
      sceneNames: {
        guardian: 'سپر نگهبان',
        ocean: 'موج‌های دریا',
        bloom: 'گل شکوفا',
        cosmos: 'ستاره‌های مداری',
      },
      generatedMessage: 'انیمیشن آماده است',
    },
  },
};
