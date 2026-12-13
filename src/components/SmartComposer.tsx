import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  AudioLines,
  Brain,
  Compass,
  Eraser,
  FileAudio,
  Globe,
  HeartHandshake,
  Link2,
  Mic,
  Paperclip,
  PhoneOff,
  Shield,
  Square,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import { buildSperaLiveWsUrl, float32ToPcm16Base64 } from '../lib/liveAudio';
import type { AnalysisMode, AttachedFilePayload, Language } from '../types/spera';

interface SmartComposerProps {
  t: TranslationBundle;
  language: Language;
  message: string;
  onMessageChange: (val: string) => void;
  url: string;
  onUrlChange: (val: string) => void;
  showUrlInput: boolean;
  onToggleUrlInput: () => void;
  attachment: AttachedFilePayload | null;
  onAttachmentChange: (file: AttachedFilePayload | null) => void;
  mode: AnalysisMode;
  onModeChange: (mode: AnalysisMode) => void;
  isLoading: boolean;
  onSubmit: () => void;
  onClear: () => void;
  onOpenVoiceLive?: () => void;
  showShortcuts?: boolean;
  fileError: string | null;
  onFileError: (err: string | null) => void;
}

const ACCEPTED_MIME_MAP: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

const ACCEPTED_AUDIO_MIME_MAP: Record<string, string> = {
  mp3: 'audio/mp3',
  mpeg: 'audio/mpeg',
  wav: 'audio/wav',
  webm: 'audio/webm',
  ogg: 'audio/ogg',
  mp4: 'audio/mp4',
  m4a: 'audio/m4a',
  aac: 'audio/aac',
  flac: 'audio/flac',
};

const MAX_FILE_BYTES = 12 * 1024 * 1024;

function hasSensitivePattern(text: string): boolean {
  if (!text) return false;
  return (
    /\b(?:\d[ -]*?){13,19}\b/.test(text) ||
    /\b(?:cvv|pin)\s*[:=]?\s*\d{3,6}\b/i.test(text) ||
    /\b(?:password|passcode|رمز\s*عبور)\s*[:=]\s*\S{4,}/i.test(text) ||
    /\b(?:AIza[0-9A-Za-z\-_]{30,}|sk-[0-9A-Za-z]{20,})\b/.test(text)
  );
}

function hasVoiceCallPattern(text: string): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  const enMarkers = [
    'phone call',
    'suspicious call',
    'called me',
    'calling me',
    'on the phone',
    'voice message',
    'voice note',
    'voicemail',
    'audio message',
    'audio request',
    'vishing',
    'caller id',
    'spoofed call',
    'voice cloning',
    'cloned voice',
    'deepfake voice',
    'ai voice',
    'robocall',
    'stay on the line',
  ];
  const faMarkers = [
    'تماس تلفنی',
    'تماس مشکوک',
    'زنگ زد',
    'زنگ زده',
    'تلفن زد',
    'پشت خط',
    'خط را قطع نکن',
    'پیام صوتی',
    'ویس',
    'فایل صوتی',
    'درخواست صوتی',
    'شماره ناشناس',
    'شبیه‌سازی صدا',
    'صدای مشابه',
    'کلون صدا',
    'تلفنی خواست',
    'پشت تلفن',
    'ویشینگ',
  ];
  return enMarkers.some((m) => lower.includes(m)) || faMarkers.some((m) => text.includes(m));
}

export const SmartComposer: React.FC<SmartComposerProps> = ({
  t,
  language,
  message,
  onMessageChange,
  url,
  onUrlChange,
  showUrlInput,
  onToggleUrlInput,
  attachment,
  onAttachmentChange,
  mode,
  onModeChange,
  isLoading,
  onSubmit,
  onClear,
  onOpenVoiceLive,
  showShortcuts = false,
  fileError,
  onFileError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const [audioDrawerOpen, setAudioDrawerOpen] = useState(false);
  const [liveDictationStatus, setLiveDictationStatus] = useState<'idle' | 'connecting' | 'listening'>('idle');
  const [interimSpeech, setInterimSpeech] = useState('');
  const [isTranscribingFile, setIsTranscribingFile] = useState(false);

  // Refs prevent stale closures inside onaudioprocess & ws.onmessage
  const messageRef = useRef(message);
  const onMessageChangeRef = useRef(onMessageChange);
  const dictateWsRef = useRef<WebSocket | null>(null);
  const dictateReadyRef = useRef(false);
  const dictateCtxRef = useRef<AudioContext | null>(null);
  const dictateStreamRef = useRef<MediaStream | null>(null);
  const dictateSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const dictateProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const dictateZeroGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    messageRef.current = message;
  }, [message]);

  useEffect(() => {
    onMessageChangeRef.current = onMessageChange;
  }, [onMessageChange]);

  const stopLiveDictation = () => {
    dictateReadyRef.current = false;
    if (dictateProcessorRef.current) {
      dictateProcessorRef.current.onaudioprocess = null;
      try {
        dictateProcessorRef.current.disconnect();
      } catch {
        // Ignore
      }
      dictateProcessorRef.current = null;
    }
    if (dictateSourceRef.current) {
      try {
        dictateSourceRef.current.disconnect();
      } catch {
        // Ignore
      }
      dictateSourceRef.current = null;
    }
    if (dictateZeroGainRef.current) {
      try {
        dictateZeroGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      dictateZeroGainRef.current = null;
    }
    if (dictateStreamRef.current) {
      dictateStreamRef.current.getTracks().forEach((track) => track.stop());
      dictateStreamRef.current = null;
    }
    if (dictateCtxRef.current) {
      dictateCtxRef.current.close().catch(() => {});
      dictateCtxRef.current = null;
    }
    if (dictateWsRef.current) {
      const ws = dictateWsRef.current;
      dictateWsRef.current = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        try {
          ws.close();
        } catch {
          // Ignore
        }
      }
    }
    setInterimSpeech('');
    setLiveDictationStatus('idle');
  };

  useEffect(() => {
    return () => {
      stopLiveDictation();
    };
  }, []);

  const appendTranscriptToMessage = (chunk: string) => {
    const clean = chunk.trim();
    if (!clean) return;
    const current = messageRef.current;
    const separator =
      current.length === 0 || current.endsWith('\n') || current.endsWith(' ') ? '' : ' ';
    const next = `${current}${separator}${clean}`;
    messageRef.current = next;
    onMessageChangeRef.current(next);
  };

  const handleStartLiveDictation = async () => {
    onFileError(null);
    stopLiveDictation();
    setLiveDictationStatus('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      dictateStreamRef.current = stream;

      const audioCtx = new AudioContext({ sampleRate: 16000 });
      dictateCtxRef.current = audioCtx;
      if (audioCtx.state === 'suspended') await audioCtx.resume();

      const source = audioCtx.createMediaStreamSource(stream);
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      const zeroGain = audioCtx.createGain();
      zeroGain.gain.value = 0;

      source.connect(processor);
      processor.connect(zeroGain);
      zeroGain.connect(audioCtx.destination);

      dictateSourceRef.current = source;
      dictateProcessorRef.current = processor;
      dictateZeroGainRef.current = zeroGain;

      const ws = new WebSocket(buildSperaLiveWsUrl({ mode: 'transcribe', lang: language }));
      dictateWsRef.current = ws;

      processor.onaudioprocess = (event) => {
        if (
          !dictateReadyRef.current ||
          !dictateWsRef.current ||
          dictateWsRef.current.readyState !== WebSocket.OPEN
        ) {
          return;
        }
        const pcm = float32ToPcm16Base64(event.inputBuffer.getChannelData(0), audioCtx.sampleRate);
        dictateWsRef.current.send(JSON.stringify({ type: 'audio', data: pcm }));
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as {
            type?: string;
            text?: string;
            message?: string;
          };
          if (payload.type === 'ready') {
            dictateReadyRef.current = true;
            setLiveDictationStatus('listening');
          } else if (payload.type === 'interimTranscript' && payload.text) {
            setInterimSpeech(payload.text);
          } else if (payload.type === 'transcript' && payload.text) {
            setInterimSpeech('');
            appendTranscriptToMessage(payload.text);
          } else if (payload.type === 'error') {
            onFileError(payload.message || 'Live transcription encountered an error.');
            stopLiveDictation();
          } else if (payload.type === 'closed') {
            stopLiveDictation();
          }
        } catch {
          // Ignore malformed WS message
        }
      };

      ws.onerror = () => {
        onFileError(
          language === 'fa'
            ? 'اتصال رونویسی زنده برقرار نشد. لطفاً کلید API یا شبکه را بررسی کنید.'
            : 'Unable to start live transcription connection. Please check your API key or network.'
        );
        stopLiveDictation();
      };

      ws.onclose = () => {
        if (dictateWsRef.current === ws) {
          stopLiveDictation();
        }
      };
    } catch {
      onFileError(t.audioTools.micPermissionError);
      stopLiveDictation();
    }
  };

  const handleAudioFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFileError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      onFileError(t.audioTools.audioFileTooLarge);
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const baseMime = (file.type || ACCEPTED_AUDIO_MIME_MAP[ext] || '')
      .split(';')[0]
      .trim()
      .toLowerCase();

    if (!Object.values(ACCEPTED_AUDIO_MIME_MAP).includes(baseMime)) {
      onFileError(t.audioTools.unsupportedAudioFormat);
      return;
    }

    setIsTranscribingFile(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = String(reader.result || '');
        const audioBase64 = result.includes(',') ? result.split(',')[1] : result;
        const res = await fetch('/api/spera/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType: baseMime,
            language,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Audio transcription failed.');
        }
        if (typeof data.transcript === 'string' && data.transcript.trim()) {
          appendTranscriptToMessage(data.transcript);
        }
      } catch (err: unknown) {
        onFileError(err instanceof Error ? err.message : 'Unable to transcribe audio file.');
      } finally {
        setIsTranscribingFile(false);
      }
    };
    reader.onerror = () => {
      setIsTranscribingFile(false);
      onFileError('Unable to read the selected audio file.');
    };
    reader.readAsDataURL(file);
  };

  const sensitiveWarning = hasSensitivePattern(`${message}\n${url}`);
  const voiceCallWarning = mode !== 'universal' && hasVoiceCallPattern(message);
  const canSend =
    !isLoading &&
    !isTranscribingFile &&
    (message.trim().length > 0 || url.trim().length > 0 || attachment !== null);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      onFileError('File exceeds 12 MB limit.');
      e.target.value = '';
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const resolvedMime = file.type || ACCEPTED_MIME_MAP[ext] || '';
    if (!Object.values(ACCEPTED_MIME_MAP).includes(resolvedMime)) {
      onFileError('Unsupported file format. Please select PDF, DOCX, XLSX, PPTX, TXT, or an image.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      onAttachmentChange({
        name: file.name,
        mimeType: resolvedMime,
        sizeBytes: file.size,
        dataBase64: base64,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) onSubmit();
    }
  };

  const modeOptions: Array<{ id: AnalysisMode; icon: React.ReactNode }> = [
    { id: 'standard', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'deep_thinking', icon: <Brain className="w-3.5 h-3.5" /> },
    { id: 'fast_triage', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'threat_intel', icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'calm_advisor', icon: <HeartHandshake className="w-3.5 h-3.5" /> },
    { id: 'siem_defense', icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: 'universal', icon: <Compass className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="w-full space-y-3">
      {/* Sensitive input live guard */}
      {sensitiveWarning && (
        <div
          role="alert"
          className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-50 border border-[#F4B860] text-[#78350F] text-xs leading-relaxed"
        >
          <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <span>{t.composer.sensitiveDetectedBanner}</span>
        </div>
      )}

      {/* Voice & Call Threat live guard */}
      {voiceCallWarning && (
        <div
          role="alert"
          className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#EDE9FE]/55 border border-[#A78BFA]/55 text-[#101426] text-xs leading-relaxed"
        >
          <PhoneOff className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
          <span>{t.voiceCallAlert.liveComposerNotice}</span>
        </div>
      )}

      {/* Composer Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 space-y-3 focus-within:border-[#A78BFA] transition-colors">
        {/* Mode segmented selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1 bg-[#F5F6FA] p-1 rounded-xl">
            {modeOptions.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onModeChange(opt.id)}
                  title={t.composer.modes[opt.id].hint}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? opt.id === 'calm_advisor'
                        ? 'bg-[#64C8B5]/20 text-[#0F5347] border border-[#64C8B5]/50'
                        : 'bg-white text-[#101426] shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-[#101426]'
                  }`}
                >
                  {opt.icon}
                  <span>{t.composer.modes[opt.id].label}</span>
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            {t.composer.modes[mode].hint}
          </span>
        </div>

        {/* Multiline message box */}
        <textarea
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          placeholder={t.composer.placeholder}
          aria-label={t.composer.placeholder}
          className="w-full resize-y min-h-[82px] max-h-[240px] bg-transparent text-sm text-[#101426] placeholder:text-slate-400 focus:outline-none leading-relaxed"
        />

        {/* Optional URL input */}
        {showUrlInput && (
          <div className="flex items-center gap-2 bg-[#F5F6FA] border border-slate-200 rounded-xl px-3 py-2">
            <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              dir="ltr"
              value={url}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder={t.composer.urlPlaceholder}
              aria-label={t.composer.urlPlaceholder}
              className="flex-1 bg-transparent font-mono text-xs text-[#101426] placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                onUrlChange('');
                onToggleUrlInput();
              }}
              aria-label={t.composer.hideUrl}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Attached file indicator */}
        {attachment && (
          <div className="flex items-center justify-between gap-2 bg-[#EDE9FE]/55 border border-[#A78BFA]/40 rounded-xl px-3 py-2 text-xs text-[#101426]">
            <div className="flex items-center gap-2 min-w-0">
              <Paperclip className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
              <span className="font-medium truncate">{attachment.name}</span>
              <span className="text-slate-500 font-mono tabular-nums shrink-0">
                {(attachment.sizeBytes / 1024).toFixed(0)} KB
              </span>
            </div>
            <button
              type="button"
              onClick={() => onAttachmentChange(null)}
              aria-label="Remove attached file"
              className="p-1 rounded-md text-slate-500 hover:text-[#101426] hover:bg-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Audio Speech-to-Text inline bar */}
        {audioDrawerOpen && (
          <div className="bg-[#F5F6FA] border border-slate-200 rounded-xl p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mic className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span className="text-xs font-semibold text-[#101426]">
                  {t.audioTools.transcribeTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopLiveDictation();
                  setAudioDrawerOpen(false);
                }}
                aria-label="Close audio transcription bar"
                className="p-1 rounded-md text-slate-400 hover:text-[#101426] hover:bg-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {liveDictationStatus === 'idle' ? (
                <button
                  type="button"
                  disabled={isTranscribingFile}
                  onClick={handleStartLiveDictation}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101426] text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-45 transition-colors whitespace-nowrap"
                >
                  <Mic className="w-3.5 h-3.5 text-[#64C8B5]" />
                  <span>{t.audioTools.startMicTranscribe}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopLiveDictation}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#9F1239] text-white text-xs font-medium hover:bg-[#881337] transition-colors whitespace-nowrap"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>
                    {liveDictationStatus === 'connecting'
                      ? t.audioTools.connectingLiveMic
                      : t.audioTools.stopMicTranscribe}
                  </span>
                </button>
              )}

              <input
                ref={audioInputRef}
                type="file"
                accept=".mp3,.wav,.m4a,.webm,.ogg,.aac,.flac,audio/*"
                onChange={handleAudioFilePick}
                className="hidden"
              />
              <button
                type="button"
                disabled={isTranscribingFile || liveDictationStatus !== 'idle'}
                onClick={() => audioInputRef.current?.click()}
                title={t.audioTools.supportedAudioHint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                <FileAudio className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>
                  {isTranscribingFile ? t.audioTools.transcribingFile : t.audioTools.uploadAudioFile}
                </span>
              </button>

              <span className="text-[11px] text-slate-500">
                {liveDictationStatus === 'listening'
                  ? t.audioTools.listeningLive
                  : t.audioTools.supportedAudioHint}
              </span>
            </div>

            {interimSpeech && (
              <div className="bg-white border border-[#A78BFA]/45 rounded-lg px-3 py-2 text-xs text-slate-700">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#6D28D9] me-2">
                  {t.audioTools.livePreviewLabel}:
                </span>
                <span>{interimSpeech}</span>
              </div>
            )}
          </div>
        )}

        {fileError && (
          <p className="text-xs text-[#9F1239] bg-[#FFE4E6] px-3 py-2 rounded-lg">{fileError}</p>
        )}

        {/* Bottom action toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.xlsx,.pptx,.txt,.png,.jpg,.jpeg,.webp"
              onChange={handleFilePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={t.composer.supportedFilesHint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-[#F5F6FA] transition-colors whitespace-nowrap"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span>{t.composer.attachFile}</span>
            </button>

            <button
              type="button"
              onClick={onToggleUrlInput}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                showUrlInput
                  ? 'border-[#A78BFA] bg-[#EDE9FE]/50 text-[#101426]'
                  : 'border-slate-200 text-slate-700 hover:bg-[#F5F6FA]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>{showUrlInput ? t.composer.hideUrl : t.composer.addUrl}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (audioDrawerOpen) {
                  stopLiveDictation();
                  setAudioDrawerOpen(false);
                } else {
                  setAudioDrawerOpen(true);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                audioDrawerOpen || liveDictationStatus !== 'idle'
                  ? 'border-[#A78BFA] bg-[#EDE9FE]/50 text-[#101426]'
                  : 'border-slate-200 text-slate-700 hover:bg-[#F5F6FA]'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{t.audioTools.transcribeBtn}</span>
            </button>

            {onOpenVoiceLive && (
              <button
                type="button"
                onClick={onOpenVoiceLive}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#64C8B5]/60 bg-[#64C8B5]/10 text-xs font-medium text-[#0F5347] hover:bg-[#64C8B5]/20 transition-colors whitespace-nowrap"
              >
                <AudioLines className="w-3.5 h-3.5" />
                <span>{t.audioTools.voiceChatBtn}</span>
              </button>
            )}

            {(message || url || attachment) && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-[#101426] hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{t.composer.clear}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={!canSend}
            onClick={onSubmit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101426] text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <span>{isLoading ? t.composer.analyzing : t.composer.send}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Privacy reminder */}
      <p className="text-[11px] text-slate-500 text-center px-2">
        {t.composer.privacyGuardNotice}
      </p>

      {/* Quick Action Shortcuts */}
      {showShortcuts && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {t.shortcuts.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                onMessageChange(sc.prompt);
                onModeChange(sc.mode);
                if (sc.openUrlInput && !showUrlInput) {
                  onToggleUrlInput();
                }
              }}
              className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                sc.id === 'scammed'
                  ? 'bg-[#64C8B5]/12 border-[#64C8B5]/45 text-[#0F5347] hover:bg-[#64C8B5]/20'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#A78BFA] hover:text-[#101426]'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
