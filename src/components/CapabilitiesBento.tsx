import { useState } from 'react';

type CurvePresetId = 'natural' | 'cinema' | 'highkey';

const CURVE_PATHS: Record<CurvePresetId, { label: string; d: string; accent: string }> = {
  natural: {
    label: 'Natural',
    d: 'M 10 130 C 70 110, 170 48, 250 14',
    accent: '#38BDF8',
  },
  cinema: {
    label: 'Cinema S-Curve',
    d: 'M 10 130 C 85 128, 155 18, 250 14',
    accent: '#F59E0B',
  },
  highkey: {
    label: 'High Key',
    d: 'M 10 130 C 55 72, 130 28, 250 14',
    accent: '#818CF8',
  },
};

export function CapabilitiesBento() {
  const [curvePreset, setCurvePreset] = useState<CurvePresetId>('cinema');
  const activeCurve = CURVE_PATHS[curvePreset];

  return (
    <section id="workflow" className="relative py-24 px-5 sm:px-8">
      <div className="max-w-[1280px] mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="text-xs sm:text-sm text-sky-400 font-medium mb-2.5">
            Core Engine · Designed for Precision
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F6FB]"
            style={{ textWrap: 'balance' }}
          >
            Built like a desktop darkroom. Fast enough for touch.
          </h2>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 01 (2 cols) */}
          <article className="md:col-span-2 glass-panel rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs text-slate-400 mb-3">
                Non-Destructive Compositing · 18 Blend Modes
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-white mb-3">
                01. Unlimited Layers & Sub-Pixel Masking
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Isolate skies, subjects, or architectural reflections with magnetic lasso edges,
                feathered brushes, and invertible alpha masks—every stroke stays editable hours or
                months later.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/10">
              <div>
                <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-white">
                  16-bit
                </div>
                <div className="text-xs text-slate-400 mt-1">Color depth</div>
              </div>
              <div>
                <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-sky-300">
                  60 fps
                </div>
                <div className="text-xs text-slate-400 mt-1">Pinch & layer pan</div>
              </div>
              <div>
                <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-white">
                  0 ms
                </div>
                <div className="text-xs text-slate-400 mt-1">Cloud upload delay</div>
              </div>
            </div>
          </article>

          {/* Card 02 (1 col) */}
          <article className="glass-panel rounded-2xl p-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs text-slate-400 mb-3">
                On-Device Engine · Zero Tracking
              </p>
              <h3 className="font-display text-xl font-semibold text-white mb-3">
                02. Private Offline Processing
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                RAW files and multi-layer projects execute directly on your device GPU. Work in
                transit, on set, or offline without sending source photos to external servers.
              </p>
            </div>

            <div className="pt-5 border-t border-white/10 text-xs text-slate-400">
              Local Project Format · Instant Export (PNG, JPEG, WEBP)
            </div>
          </article>

          {/* Card 03 (1 col - Interactive Curve Preview) */}
          <article className="glass-panel rounded-2xl p-7 flex flex-col justify-between gap-5">
            <div>
              <p className="text-xs text-slate-400 mb-3">
                Interactive Spline · RGB Channels
              </p>
              <h3 className="font-display text-xl font-semibold text-white mb-2">
                03. Precision Tone Curves
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Sculpt shadow roll-off and highlight clarity with live spline presets.
              </p>
            </div>

            <div className="rounded-xl bg-black/30 border border-white/10 p-3">
              <svg
                viewBox="0 0 260 144"
                className="w-full h-32 overflow-visible"
                role="img"
                aria-label={`Tone curve graph showing ${activeCurve.label} profile`}
              >
                <line x1="10" y1="72" x2="250" y2="72" stroke="rgba(255,255,255,0.08)" />
                <line x1="130" y1="14" x2="130" y2="130" stroke="rgba(255,255,255,0.08)" />
                <line
                  x1="10"
                  y1="130"
                  x2="250"
                  y2="14"
                  stroke="rgba(255,255,255,0.16)"
                  strokeDasharray="4 4"
                />
                <path
                  d={activeCurve.d}
                  fill="none"
                  stroke={activeCurve.accent}
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
              </svg>
            </div>

            <div className="flex items-center gap-1.5">
              {(Object.keys(CURVE_PATHS) as CurvePresetId[]).map((key) => {
                const active = curvePreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCurvePreset(key)}
                    aria-pressed={active}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-sky-400 text-[#090B10] font-semibold'
                        : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {CURVE_PATHS[key].label}
                  </button>
                );
              })}
            </div>
          </article>

          {/* Card 04 (2 cols) */}
          <article className="md:col-span-2 glass-panel rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs text-slate-400 mb-3">
                Depth Optics · Realistic Grounding
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-white mb-3">
                04. Shadow, Reflection & Sky Replacement Tools
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Composite cut-out subjects cleanly into new scenes with directional drop shadows,
                mirror surface reflections, and matched horizon atmospheric tinting—without juggling
                multiple plugins.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/10 text-sm">
              <div>
                <div className="font-medium text-white">Directional Shadows</div>
                <div className="text-xs text-slate-400 mt-1">
                  Angle, softness, and perspective skew
                </div>
              </div>
              <div>
                <div className="font-medium text-white">Water & Glass Reflections</div>
                <div className="text-xs text-slate-400 mt-1">
                  Opacity fade and surface ripple blur
                </div>
              </div>
              <div>
                <div className="font-medium text-white">Color Match LUTs</div>
                <div className="text-xs text-slate-400 mt-1">
                  Harmonize foreground subject tones
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
