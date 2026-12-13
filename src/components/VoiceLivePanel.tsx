import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  AudioLines,
  FileText,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  ShieldCheck,
  Volume2,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { Language } from '../types/spera';
import {
  buildSperaLiveWsUrl,
  float32ToPcm16Base64,
  pcm16Base64ToFloat32,
} from '../lib/liveAudio';

interface VoiceLivePanelProps {
  open: boolean;
  onClose: () => void;
  t: TranslationBundle;
  language: Language;
  onSendTranscriptToComposer: (transcriptText: string) => void;
}

type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'interrupted';

interface TranscriptEntry {
  id: string;
  speaker: 'you' | 'spera';
  text: string;
}

const PRESET_VOICES = [
  { id: 'Zephyr', label: 'Zephyr' },
  { id: 'Kore', label: 'Kore' },
  { id: 'Puck', label: 'Puck' },
  { id: 'Charon', label: 'Charon' },
  { id: 'Fenrir', label: 'Fenrir' },
] as const;

export const VoiceLivePanel: React.FC<VoiceLivePanelProps> = ({
  open,
  onClose,
  t,
  language,
  onSendTranscriptToComposer,
}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [selectedVoice, setSelectedVoice] = useState<string>('Zephyr');
  const [isMuted, setIsMuted] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [midCallText, setMidCallText] = useState('');

  // Mutable refs for audio callbacks & WebSocket handlers to prevent stale closures
  const wsRef = useRef<WebSocket | null>(null);
  const isReadyRef = useRef(false);
  const isMutedRef = useRef(false);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const zeroGainRef = useRef<GainNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  const stopPlaybackQueue = () => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already-stopped source
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const cleanupSession = () => {
    isReadyRef.current = false;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch {
        // Ignore
      }
      analyserRef.current = null;
    }

    if (zeroGainRef.current) {
      try {
        zeroGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      zeroGainRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    stopPlaybackQueue();

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        try {
          ws.close();
        } catch {
          // Ignore
        }
      }
    }

    setMicLevel(0);
    setStatus('idle');
    setIsMuted(false);
    isMutedRef.current = false;
  };

  useEffect(() => {
    if (!open) {
      cleanupSession();
    }
    return () => {
      cleanupSession();
    };
  }, [open]);

  const appendTranscriptDelta = (speaker: 'you' | 'spera', delta: string) => {
    const clean = delta.replace(/\s+/g, ' ');
    if (!clean.trim()) return;
    setEntries((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker) {
        const needsSpace =
          last.text.length > 0 &&
          !last.text.endsWith(' ') &&
          !clean.startsWith(' ') &&
          !/^[.,!?;:،؛]/.test(clean);
        const updatedText = `${last.text}${needsSpace ? ' ' : ''}${clean.trimStart()}`;
        return [...prev.slice(0, -1), { ...last, text: updatedText }];
      }
      return [
        ...prev,
        {
          id: `${speaker}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          speaker,
          text: clean.trim(),
        },
      ];
    });
  };

  const playPcm24kChunk = (base64Audio: string) => {
    const outputCtx = outputCtxRef.current;
    if (!outputCtx) return;
    if (outputCtx.state === 'suspended') {
      outputCtx.resume().catch(() => {});
    }

    const float32 = pcm16Base64ToFloat32(base64Audio);
    if (float32.length === 0) return;

    const buffer = outputCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = outputCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outputCtx.destination);

    const startAt = Math.max(outputCtx.currentTime, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;
    activeSourcesRef.current.add(source);

    setStatus('speaking');

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0 && wsRef.current?.readyState === WebSocket.OPEN) {
        setStatus('listening');
      }
    };
  };

  const handleStartSession = async () => {
    cleanupSession();
    setErrorMsg(null);
    setStatus('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;

      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();

      const source = inputCtx.createMediaStreamSource(stream);
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 256;
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      const zeroGain = inputCtx.createGain();
      zeroGain.gain.value = 0;

      source.connect(analyser);
      analyser.connect(processor);
      processor.connect(zeroGain);
      zeroGain.connect(inputCtx.destination);

      sourceNodeRef.current = source;
      analyserRef.current = analyser;
      processorRef.current = processor;
      zeroGainRef.current = zeroGain;

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const updateMeter = () => {
        if (!analyserRef.current) return;
        if (isMutedRef.current) {
          setMicLevel(0);
        } else {
          analyserRef.current.getByteFrequencyData(freqData);
          let sum = 0;
          for (let i = 0; i < freqData.length; i++) sum += freqData[i];
          const avg = sum / Math.max(1, freqData.length);
          setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
        }
        rafRef.current = requestAnimationFrame(updateMeter);
      };
      rafRef.current = requestAnimationFrame(updateMeter);

      const wsUrl = buildSperaLiveWsUrl({
        mode: 'conversation',
        lang: language,
        voice: selectedVoice,
      });
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      processor.onaudioprocess = (event) => {
        if (
          !isReadyRef.current ||
          isMutedRef.current ||
          !wsRef.current ||
          wsRef.current.readyState !== WebSocket.OPEN
        ) {
          return;
        }
        const channelData = event.inputBuffer.getChannelData(0);
        const base64Pcm = float32ToPcm16Base64(channelData, inputCtx.sampleRate);
        wsRef.current.send(JSON.stringify({ type: 'audio', data: base64Pcm }));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
          };
          if (msg.type === 'ready') {
            isReadyRef.current = true;
            setStatus('listening');
          } else if (msg.type === 'audio' && msg.data) {
            playPcm24kChunk(msg.data);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            appendTranscriptDelta('you', msg.text);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            appendTranscriptDelta('spera', msg.text);
          } else if (msg.type === 'interrupted') {
            stopPlaybackQueue();
            setStatus('interrupted');
            setTimeout(() => {
              if (wsRef.current?.readyState === WebSocket.OPEN) {
                setStatus('listening');
              }
            }, 600);
          } else if (msg.type === 'turnComplete') {
            if (activeSourcesRef.current.size === 0 && wsRef.current?.readyState === WebSocket.OPEN) {
              setStatus('listening');
            }
          } else if (msg.type === 'error') {
            setErrorMsg(msg.message || 'Live voice session error.');
            cleanupSession();
          } else if (msg.type === 'closed') {
            cleanupSession();
          }
        } catch {
          // Ignore invalid JSON message
        }
      };

      ws.onerror = () => {
        setErrorMsg(
          language === 'fa'
            ? 'اتصال مکالمه صوتی زنده برقرار نشد. لطفاً کلید API یا شبکه را بررسی کنید.'
            : 'Unable to establish live voice connection. Please verify your API key or network.'
        );
        cleanupSession();
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          cleanupSession();
        }
      };
    } catch {
      setErrorMsg(t.audioTools.micPermissionError);
      cleanupSession();
    }
  };

  const handleSendMidCallText = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = midCallText.trim();
    if (!trimmed || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: 'text', text: trimmed }));
    appendTranscriptDelta('you', trimmed);
    setMidCallText('');
  };

  const handleSendTranscriptToComposer = () => {
    if (entries.length === 0) return;
    const formatted = entries
      .map((entry) =>
        `${entry.speaker === 'you' ? t.audioTools.youLabel : t.audioTools.speraLabel}: ${entry.text}`
      )
      .join('\n');
    onSendTranscriptToComposer(formatted);
    cleanupSession();
    onClose();
  };

  if (!open) return null;

  const isActive = status !== 'idle';
  const statusLabel =
    status === 'connecting'
      ? t.audioTools.statusConnecting
      : status === 'listening'
      ? t.audioTools.statusListening
      : status === 'speaking'
      ? t.audioTools.statusSpeaking
      : status === 'interrupted'
      ? t.audioTools.statusInterrupted
      : t.audioTools.statusIdle;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101426]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spera-voice-title"
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#101426] text-white flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#64C8B5]/18 border border-[#64C8B5]/40 flex items-center justify-center shrink-0">
              <AudioLines className="w-5 h-5 text-[#64C8B5]" />
            </div>
            <div className="min-w-0">
              <h2 id="spera-voice-title" className="font-display text-base font-semibold">
                {t.audioTools.voiceChatTitle}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                {t.audioTools.voiceChatSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              cleanupSession();
              onClose();
            }}
            aria-label={t.audioTools.closePanel}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status & Controls Bar */}
        <div className="px-6 py-4 bg-[#F5F6FA] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                status === 'speaking'
                  ? 'bg-[#6D28D9]'
                  : status === 'listening'
                  ? 'bg-[#0F766E]'
                  : status === 'connecting'
                  ? 'bg-[#B45309]'
                  : 'bg-slate-400'
              }`}
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold text-[#101426]">{statusLabel}</p>
              {isActive && (
                <div className="flex items-center gap-1.5 mt-1" aria-hidden="true">
                  {[16, 32, 48, 64, 80].map((threshold) => (
                    <span
                      key={threshold}
                      className={`w-3 h-1 rounded-full transition-colors ${
                        micLevel >= threshold ? 'bg-[#0F766E]' : 'bg-slate-300'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <Volume2 className="w-3.5 h-3.5 text-slate-500" />
              <span className="sr-only sm:not-sr-only">{t.audioTools.voiceSelectLabel}:</span>
              <select
                value={selectedVoice}
                disabled={isActive}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#101426] focus:outline-none focus:border-[#A78BFA] disabled:opacity-60"
              >
                {PRESET_VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>

            {isActive && (
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                  isMuted
                    ? 'bg-amber-50 border-[#F4B860] text-[#78350F]'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{isMuted ? t.audioTools.unmuteMic : t.audioTools.muteMic}</span>
              </button>
            )}

            {!isActive ? (
              <button
                type="button"
                onClick={handleStartSession}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101426] text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#64C8B5]" />
                <span>{t.audioTools.startVoiceCall}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={cleanupSession}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9F1239] text-white text-xs font-medium hover:bg-[#881337] transition-colors whitespace-nowrap"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span>{t.audioTools.endVoiceCall}</span>
              </button>
            )}
          </div>
        </div>

        {/* Error notice */}
        {errorMsg && (
          <div
            role="alert"
            className="mx-6 mt-4 flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-[#E66B73] text-[#881337] text-xs"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Live Transcript Feed */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 min-h-[220px]">
          {entries.length === 0 ? (
            <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center px-6 space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE]/70 flex items-center justify-center text-[#6D28D9]">
                <Mic className="w-5 h-5" />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
                {t.audioTools.emptyTranscriptHint}
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className={`flex ${entry.speaker === 'you' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    entry.speaker === 'you'
                      ? 'bg-[#101426] text-white'
                      : 'bg-[#F5F6FA] border border-slate-200 text-[#101426]'
                  }`}
                >
                  <p
                    className={`text-[10px] font-semibold uppercase tracking-wide mb-0.5 ${
                      entry.speaker === 'you' ? 'text-[#64C8B5]' : 'text-[#6D28D9]'
                    }`}
                  >
                    {entry.speaker === 'you' ? t.audioTools.youLabel : t.audioTools.speraLabel}
                  </p>
                  <p className="whitespace-pre-wrap">{entry.text}</p>
                </div>
              </div>
            ))
          )}
          <div ref={transcriptEndRef} />
        </div>

        {/* Optional mid-call text & footer actions */}
        <div className="px-6 py-3.5 bg-[#F5F6FA] border-t border-slate-200 space-y-2.5">
          {isActive && (
            <form onSubmit={handleSendMidCallText} className="flex items-center gap-2">
              <input
                type="text"
                value={midCallText}
                onChange={(e) => setMidCallText(e.target.value)}
                placeholder={t.audioTools.sendTextInCallPlaceholder}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#101426] placeholder:text-slate-400 focus:outline-none focus:border-[#A78BFA]"
              />
              <button
                type="submit"
                disabled={!midCallText.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#101426] text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                <span>{t.audioTools.sendTextBtn}</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
              <span>{t.audioTools.privacyCallNote}</span>
            </p>

            {entries.length > 0 && (
              <button
                type="button"
                onClick={handleSendTranscriptToComposer}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#A78BFA]/60 text-xs font-medium text-[#101426] hover:bg-[#EDE9FE]/50 transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>{t.audioTools.copyTranscriptToComposer}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
