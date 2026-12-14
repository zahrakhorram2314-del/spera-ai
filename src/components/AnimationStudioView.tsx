import React, { useRef, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { AnimationScene } from '../types/spera';

interface AnimationStudioViewProps {
  t: TranslationBundle['animationStudio'];
}

const SCENE_MATCHERS: Array<{ scene: AnimationScene; pattern: RegExp }> = [
  { scene: 'ocean', pattern: /ocean|sea|wave|دریا|موج/iu },
  { scene: 'bloom', pattern: /flower|bloom|rose|گل|شکوفه/iu },
  { scene: 'cosmos', pattern: /space|planet|star|cosmos|فضا|سیاره|ستاره/iu },
  { scene: 'guardian', pattern: /shield|guard|security|امن|سپر|امنیت/iu },
];

const SCENE_COLORS: Record<
  AnimationScene,
  { background: string; accent: string; highlight: string }
> = {
  guardian: { background: '#101426', accent: '#A78BFA', highlight: '#64C8B5' },
  ocean: { background: '#102A43', accent: '#64C8B5', highlight: '#F4B860' },
  bloom: { background: '#34213D', accent: '#F4B860', highlight: '#F29AA3' },
  cosmos: { background: '#171A3A', accent: '#A78BFA', highlight: '#64C8B5' },
};

function chooseScene(prompt: string): AnimationScene {
  return SCENE_MATCHERS.find(({ pattern }) => pattern.test(prompt))?.scene ?? 'guardian';
}

const AnimationArtwork: React.FC<{
  scene: AnimationScene;
  title: string;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ scene, title, svgRef }) => {
  const colors = SCENE_COLORS[scene];

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 640 400"
      role="img"
      aria-label={title}
      className="w-full h-auto rounded-2xl"
    >
      <defs>
        <linearGradient id="scene-background" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colors.background} />
          <stop offset="100%" stopColor={colors.accent} stopOpacity=".72" />
        </linearGradient>
        <radialGradient id="scene-glow">
          <stop offset="0%" stopColor={colors.highlight} stopOpacity=".55" />
          <stop offset="100%" stopColor={colors.highlight} stopOpacity="0" />
        </radialGradient>
        <style>{`
          @keyframes scene-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
          @keyframes scene-pulse { 0%, 100% { opacity: .48; transform: scale(.92); } 50% { opacity: .9; transform: scale(1.05); } }
          @keyframes scene-turn { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes scene-wave { 0%, 100% { transform: translateX(-8px); } 50% { transform: translateX(8px); } }
          .scene-float { animation: scene-float 4s ease-in-out infinite; }
          .scene-pulse { animation: scene-pulse 3s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
          .scene-turn { animation: scene-turn 24s linear infinite; transform-box: fill-box; transform-origin: center; }
          .scene-wave { animation: scene-wave 5s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) { .scene-float, .scene-pulse, .scene-turn, .scene-wave { animation: none; } }
        `}</style>
      </defs>
      <rect width="640" height="400" rx="28" fill="url(#scene-background)" />
      <circle cx="320" cy="188" r="172" fill="url(#scene-glow)" className="scene-pulse" />
      <g fill="white" opacity=".62">
        <circle cx="86" cy="78" r="2" />
        <circle cx="534" cy="92" r="2.5" />
        <circle cx="489" cy="283" r="1.8" />
        <circle cx="136" cy="302" r="2.2" />
      </g>
      {scene === 'guardian' && (
        <g className="scene-float">
          <circle
            cx="320"
            cy="190"
            r="106"
            fill="none"
            stroke={colors.highlight}
            strokeOpacity=".35"
            strokeWidth="2"
          />
          <path
            d="M320 99 401 128v61c0 55-32 89-81 112-49-23-81-57-81-112v-61z"
            fill={colors.background}
            fillOpacity=".55"
            stroke={colors.highlight}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="m284 191 24 24 49-53"
            fill="none"
            stroke="white"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      {scene === 'ocean' && (
        <g>
          <circle cx="320" cy="145" r="48" fill={colors.highlight} className="scene-pulse" />
          <path
            className="scene-wave"
            d="M0 235c80-35 142 35 222 0s142 35 222 0 142 35 222 0v165H0z"
            fill={colors.accent}
            opacity=".82"
          />
          <path
            className="scene-wave"
            d="M0 278c80-35 142 35 222 0s142 35 222 0 142 35 222 0v122H0z"
            fill={colors.background}
            opacity=".7"
          />
          <path d="M0 316c80-32 142 32 222 0s142 32 222 0 142 32 222 0v84H0z" fill="white" opacity=".13" />
        </g>
      )}
      {scene === 'bloom' && (
        <g className="scene-float">
          <path
            d="M320 225v116m0-60c-46-46-75-7-40 20m40-4c45-47 76-8 40 20"
            fill="none"
            stroke={colors.highlight}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <g className="scene-turn">
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <ellipse
                key={angle}
                cx="320"
                cy="154"
                rx="23"
                ry="58"
                fill={colors.accent}
                stroke="white"
                strokeOpacity=".5"
                strokeWidth="2"
                transform={`rotate(${angle} 320 190)`}
              />
            ))}
          </g>
          <circle cx="320" cy="190" r="24" fill={colors.highlight} />
        </g>
      )}
      {scene === 'cosmos' && (
        <g className="scene-float">
          <ellipse cx="320" cy="190" rx="134" ry="54" fill="none" stroke="white" strokeOpacity=".72" strokeWidth="3" transform="rotate(-22 320 190)" />
          <ellipse cx="320" cy="190" rx="110" ry="78" fill="none" stroke={colors.highlight} strokeOpacity=".42" strokeWidth="2" transform="rotate(32 320 190)" />
          <circle cx="320" cy="190" r="54" fill={colors.accent} />
          <circle cx="320" cy="190" r="42" fill={colors.highlight} opacity=".55" />
          <circle cx="442" cy="142" r="15" fill="white" className="scene-pulse" />
          <circle cx="231" cy="117" r="8" fill={colors.highlight} />
        </g>
      )}
      <text x="320" y="365" textAnchor="middle" fill="white" fontFamily="sans-serif" fontSize="18" opacity=".88">
        {title.slice(0, 48)}
      </text>
    </svg>
  );
};

export const AnimationStudioView: React.FC<AnimationStudioViewProps> = ({ t }) => {
  const [prompt, setPrompt] = useState('');
  const [scene, setScene] = useState<AnimationScene>('guardian');
  const [generated, setGenerated] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) return;
    setScene(chooseScene(trimmedPrompt));
    setGenerated(true);
  };

  const handleDownload = () => {
    if (!svgRef.current) return;
    const svg = new XMLSerializer().serializeToString(svgRef.current);
    const url = URL.createObjectURL(
      new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mana-guard-animation.svg';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const title = prompt.trim() || t.sceneNames[scene];

  return (
    <section className="max-w-5xl mx-auto space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-[#6D28D9]">
          <Sparkles className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase tracking-wide">{t.title}</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#101426]">{t.title}</h1>
        <p className="text-sm text-slate-600">{t.subtitle}</p>
      </header>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4"
      >
        <label htmlFor="animation-prompt" className="block text-sm font-medium text-[#101426]">
          {t.promptLabel}
        </label>
        <textarea
          id="animation-prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder={t.promptPlaceholder}
          maxLength={240}
          rows={3}
          className="w-full resize-y rounded-xl border border-slate-200 bg-[#F5F6FA] px-4 py-3 text-sm text-[#101426] placeholder:text-slate-400 focus:border-[#A78BFA] focus:bg-white focus:outline-none"
        />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs leading-relaxed text-slate-500">{t.promptHelp}</p>
          <button
            type="submit"
            disabled={!prompt.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#101426] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-[#64C8B5]" />
            {t.createButton}
          </button>
        </div>
      </form>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(240px,1fr)]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
          <AnimationArtwork scene={scene} title={title} svgRef={svgRef} />
        </div>
        <aside className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500">{t.sceneNames[scene]}</p>
            <h2 className="font-display text-lg font-semibold text-[#101426]">
              {generated ? t.generatedMessage : t.sceneNames.guardian}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{t.localNotice}</p>
            <p className="text-xs leading-relaxed text-slate-500">{t.outputHint}</p>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-[#101426] transition-colors hover:border-[#A78BFA] hover:bg-[#EDE9FE]/50"
          >
            <Download className="w-4 h-4" />
            {t.downloadButton}
          </button>
        </aside>
      </div>
    </section>
  );
};
