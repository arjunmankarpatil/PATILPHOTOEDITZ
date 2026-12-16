import { useState } from 'react';
import { Eye, EyeOff, RotateCcw, Sliders } from 'lucide-react';
import {
  BlendMode,
  clampOpacity,
  computeCompositeFilterCss,
  DEFAULT_ADJUSTMENTS,
  INITIAL_STUDIO_LAYERS,
  StudioAdjustments,
  StudioLayer,
} from '../utils/compositor';

interface LayerStudioSectionProps {
  pavilionPhotoUrl: string;
  mountainPhotoUrl: string;
}

const BLEND_MODES: BlendMode[] = ['normal', 'multiply', 'screen', 'overlay'];

export function LayerStudioSection({
  pavilionPhotoUrl,
  mountainPhotoUrl,
}: LayerStudioSectionProps) {
  const [photoChoice, setPhotoChoice] = useState<'pavilion' | 'mountain'>('pavilion');
  const [layers, setLayers] = useState<StudioLayer[]>(INITIAL_STUDIO_LAYERS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_STUDIO_LAYERS[2].id);
  const [adjustments, setAdjustments] = useState<StudioAdjustments>(DEFAULT_ADJUSTMENTS);
  const [imgFailed, setImgFailed] = useState(false);

  const activePhotoUrl = photoChoice === 'pavilion' ? pavilionPhotoUrl : mountainPhotoUrl;
  const selectedLayer = layers.find((l) => l.id === selectedId) ?? layers[0];

  function toggleLayerVisible(id: string) {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === id ? { ...layer, visible: !layer.visible } : layer
      )
    );
  }

  function updateSelectedLayer(patch: Partial<StudioLayer>) {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === selectedLayer.id ? { ...layer, ...patch } : layer
      )
    );
  }

  function handleReset() {
    setLayers(INITIAL_STUDIO_LAYERS);
    setAdjustments(DEFAULT_ADJUSTMENTS);
    setSelectedId(INITIAL_STUDIO_LAYERS[2].id);
  }

  const skyLayer = layers.find((l) => l.id === 'layer-sky');
  const lutLayer = layers.find((l) => l.id === 'layer-lut');
  const glassLayer = layers.find((l) => l.id === 'layer-glass');
  const vignetteLayer = layers.find((l) => l.id === 'layer-vignette');

  const compositeFilter = computeCompositeFilterCss(adjustments);

  return (
    <section id="layers" className="relative py-24 sm:py-32 px-5 sm:px-8 overflow-hidden">
      {/* Ambient studio color orbs behind frosted glass panels */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[460px] h-[460px] rounded-full bg-sky-500/20 blur-[120px] ambient-orb"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-[520px] h-[520px] rounded-full bg-amber-500/15 blur-[140px] ambient-orb"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs sm:text-sm text-sky-400 font-medium mb-2.5">
              Interactive Layer Compositor · Live Preview
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F6FB]"
              style={{ textWrap: 'balance' }}
            >
              Stack masks, blend modes, and frosted optics in real time.
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl glass-panel-subtle self-start md:self-auto">
            <button
              type="button"
              onClick={() => {
                setPhotoChoice('pavilion');
                setImgFailed(false);
              }}
              aria-pressed={photoChoice === 'pavilion'}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                photoChoice === 'pavilion'
                  ? 'bg-sky-400 text-[#090B10] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Pavilion Dusk
            </button>
            <button
              type="button"
              onClick={() => {
                setPhotoChoice('mountain');
                setImgFailed(false);
              }}
              aria-pressed={photoChoice === 'mountain'}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                photoChoice === 'mountain'
                  ? 'bg-sky-400 text-[#090B10] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Alpine Ridge
            </button>
          </div>
        </div>

        {/* 2-Column Interactive Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Live Composite Canvas Preview (7 cols) */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-900">
              {!imgFailed ? (
                <img
                  src={activePhotoUrl}
                  alt={
                    photoChoice === 'pavilion'
                      ? 'Architectural glass pavilion at blue hour'
                      : 'Alpine mountain ridge at twilight'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover transition-[filter] duration-150"
                  style={{ filter: compositeFilter }}
                />
              ) : (
                <div
                  className="w-full h-full bg-gradient-to-br from-slate-800 via-sky-950 to-slate-950 flex items-center justify-center text-sm text-slate-400"
                  style={{ filter: compositeFilter }}
                >
                  Evopix 16-bit Studio Canvas
                </div>
              )}

              {/* Layer 1: Sky Luminance Mask */}
              {skyLayer?.visible && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                  style={{
                    opacity: skyLayer.opacity / 100,
                    mixBlendMode: skyLayer.blendMode,
                    background:
                      'linear-gradient(180deg, rgba(56, 189, 248, 0.55) 0%, rgba(99, 102, 241, 0.22) 45%, rgba(15, 23, 42, 0) 78%)',
                  }}
                />
              )}

              {/* Layer 2: Amber Film LUT */}
              {lutLayer?.visible && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                  style={{
                    opacity: lutLayer.opacity / 100,
                    mixBlendMode: lutLayer.blendMode,
                    background:
                      'radial-gradient(circle at 60% 52%, rgba(245, 158, 11, 0.58) 0%, rgba(30, 58, 138, 0.35) 75%)',
                  }}
                />
              )}

              {/* Layer 4: Optical Vignette */}
              {vignetteLayer?.visible && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                  style={{
                    opacity: vignetteLayer.opacity / 100,
                    mixBlendMode: vignetteLayer.blendMode,
                    background:
                      'radial-gradient(circle at center, rgba(0,0,0,0) 46%, rgba(4, 7, 15, 0.92) 100%)',
                  }}
                />
              )}

              {/* Layer 3: Blurry Frosted Glass Overlay Frame */}
              {glassLayer?.visible && (
                <div
                  data-testid="frosted-glass-overlay"
                  className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 rounded-xl p-4 border border-white/20 transition-all duration-150"
                  style={{
                    opacity: glassLayer.opacity / 100,
                    mixBlendMode: glassLayer.blendMode,
                    backgroundColor: 'rgba(15, 23, 42, 0.36)',
                    backdropFilter: `blur(${adjustments.glassBlur}px) saturate(150%)`,
                    WebkitBackdropFilter: `blur(${adjustments.glassBlur}px) saturate(150%)`,
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
                  }}
                >
                  <p className="text-xs font-medium text-sky-300 mb-1">
                    Active Optical Layer
                  </p>
                  <p className="font-display text-sm font-semibold text-white">
                    {photoChoice === 'pavilion' ? 'Pavilion Atrium · RAW' : 'Alpine Ridge · RAW'}
                  </p>
                  <p className="font-mono-tabular text-xs text-slate-300 mt-1">
                    Blur {adjustments.glassBlur}px · Exp {adjustments.exposure}% · Con{' '}
                    {adjustments.contrast}%
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <span>
                Active layers:{' '}
                <strong className="text-slate-200 font-mono-tabular">
                  {layers.filter((l) => l.visible).length}/{layers.length}
                </strong>
              </span>
              <span className="font-mono-tabular">
                16-bit sRGB · Non-Destructive Pipeline
              </span>
            </div>
          </div>

          {/* Right Frosted Layer Controls Panel (5 cols) */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-sky-400" />
                  <h3 className="font-display text-base font-semibold text-white">
                    Layer Stack
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Layer Rows */}
              <div className="space-y-2">
                {layers.map((layer) => {
                  const isSelected = layer.id === selectedLayer.id;
                  return (
                    <div
                      key={layer.id}
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                        isSelected
                          ? 'bg-sky-400/12 border-sky-400/45'
                          : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(layer.id)}
                        className="flex-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md"
                      >
                        <div className="text-sm font-medium text-white">
                          {layer.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {layer.subtitle} ·{' '}
                          <span className="capitalize text-sky-300">{layer.blendMode}</span> ·{' '}
                          <span className="font-mono-tabular">{layer.opacity}%</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleLayerVisible(layer.id)}
                        aria-label={`${layer.visible ? 'Hide' : 'Show'} ${layer.name}`}
                        aria-pressed={layer.visible}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                          layer.visible
                            ? 'text-sky-300 bg-sky-400/15 hover:bg-sky-400/25'
                            : 'text-slate-500 bg-white/[0.03] hover:text-slate-300'
                        }`}
                      >
                        {layer.visible ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Layer Opacity & Blend Mode */}
            <div className="pt-4 border-t border-white/10 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="selected-layer-opacity" className="text-slate-300 font-medium">
                    Opacity — {selectedLayer.name}
                  </label>
                  <span className="font-mono-tabular text-sky-300">
                    {selectedLayer.opacity}%
                  </span>
                </div>
                <input
                  id="selected-layer-opacity"
                  type="range"
                  min={0}
                  max={100}
                  value={selectedLayer.opacity}
                  onChange={(e) =>
                    updateSelectedLayer({ opacity: clampOpacity(Number(e.target.value)) })
                  }
                  className="evopix-slider w-full"
                />
              </div>

              <div>
                <span className="block text-xs text-slate-300 font-medium mb-2">
                  Blend Mode
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {BLEND_MODES.map((mode) => {
                    const active = selectedLayer.blendMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateSelectedLayer({ blendMode: mode })}
                        aria-pressed={active}
                        className={`py-1.5 px-2 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-400 text-[#090B10] font-semibold'
                            : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Global Color & Glass Optics */}
            <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="adj-exposure" className="text-slate-400">
                    Exposure
                  </label>
                  <span className="font-mono-tabular text-slate-200">
                    {adjustments.exposure}%
                  </span>
                </div>
                <input
                  id="adj-exposure"
                  type="range"
                  min={70}
                  max={140}
                  value={adjustments.exposure}
                  onChange={(e) =>
                    setAdjustments((a) => ({ ...a, exposure: Number(e.target.value) }))
                  }
                  className="evopix-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="adj-contrast" className="text-slate-400">
                    Contrast
                  </label>
                  <span className="font-mono-tabular text-slate-200">
                    {adjustments.contrast}%
                  </span>
                </div>
                <input
                  id="adj-contrast"
                  type="range"
                  min={75}
                  max={145}
                  value={adjustments.contrast}
                  onChange={(e) =>
                    setAdjustments((a) => ({ ...a, contrast: Number(e.target.value) }))
                  }
                  className="evopix-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="adj-blur" className="text-slate-400">
                    Glass Blur
                  </label>
                  <span className="font-mono-tabular text-sky-300">
                    {adjustments.glassBlur}px
                  </span>
                </div>
                <input
                  id="adj-blur"
                  type="range"
                  min={0}
                  max={28}
                  value={adjustments.glassBlur}
                  onChange={(e) =>
                    setAdjustments((a) => ({ ...a, glassBlur: Number(e.target.value) }))
                  }
                  className="evopix-slider w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
