export type Language = 'en' | 'fa';

export type NavSection =
  | 'assistant'
  | 'analysis'
  | 'reports'
  | 'knowledge'
  | 'history'
  | 'settings';

export type AnalysisMode =
  | 'standard'
  | 'deep_thinking'
  | 'fast_triage'
  | 'calm_advisor'
  | 'threat_intel'
  | 'siem_defense'
  | 'universal';

export type RiskLevel = 'NONE' | 'LOW' | 'SUSPICIOUS' | 'HIGH' | 'CRITICAL';

export interface ManipulationTechniqueFinding {
  technique: string;
  observedIndicator: string;
  psychologicalEffect: string;
  safeVerification: string;
}

export interface TechnicalIndicatorFinding {
  indicator: string;
  detail: string;
  status: 'observed' | 'needs_verification';
}

export interface StructuredAnalysis {
  /** Optional additive metadata; absent on legacy history records. */
  responseStage?: 'STAGE_1' | 'THREAT_INTELLIGENCE';
  stage1Explanation?: string;
  stage1Limitations?: string;
  overallStatus: string;
  riskLevel: RiskLevel;
  calmModeTriggered: boolean;
  calmDeescalationMessage: string;
  whySuspicious: string[];
  manipulationTechniques: ManipulationTechniqueFinding[];
  technicalIndicators: TechnicalIndicatorFinding[];
  recommendedActions: string[];
  preventionAndPreparedness?: string[];
  regionalContextNote?: string;
  clarifyingQuestions: string[];
  uncertaintyNote: string;
  documentSummary: string;
  reportTitle: string;
}

export interface GroundingSource {
  uri: string;
  title?: string;
}

export interface AttachedFilePayload {
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  mode?: AnalysisMode;
  modelUsed?: string;
  attachmentName?: string;
  analyzedUrl?: string;
  detectedSensitiveData?: boolean;
  calmModeTriggered?: boolean;
  highStressDetected?: boolean;
  voiceCallThreatDetected?: boolean;
  breathingRecommended?: boolean;
  riskLevel?: RiskLevel;
  structured?: StructuredAnalysis;
  markdown?: string;
  sources?: GroundingSource[];
  localUrlFindings?: string[];
  feedback?: 'helpful' | 'needs_improvement';
}

export interface Conversation {
  id: string;
  title: string;
  language: Language;
  mode: AnalysisMode;
  lastRiskLevel: RiskLevel;
  messageCount: number;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface SecurityReport {
  id: string;
  conversationId: string;
  title: string;
  riskLevel: Exclude<RiskLevel, 'NONE'>;
  summary: string;
  evidencePoints: string[];
  manipulationTechniques: string[];
  technicalIndicators: string[];
  recommendedActions: string[];
  uncertaintyNote: string;
  calmModeTriggered: boolean;
  language: Language;
  createdAt: string;
}

export interface UserPreferences {
  preferredLanguage: Language;
  saveHistoryEnabled: boolean;
}
