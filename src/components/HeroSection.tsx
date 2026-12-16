import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, ArrowRight, Layers } from 'lucide-react';
import { EvopixCanvas } from '../scene/EvopixCanvas';
import {
  FINISH_PRESETS,
  FinishId,
  getViewPreset,
  LAYER_SPECS,
  VIEW_PRESETS,
  ViewPresetId,
} from '../scene/sceneMath';

interface HeroSectionProps {
  heroPhotoUrl: string;
  onDownloadClick: () => void;
}

export function HeroSection({ heroPhotoUrl, onDownloadClick }: HeroSectionProps) {
  const [explosion, setExplosion] = useState(0.38);
  const [viewPreset, setViewPreset] = useState<ViewPresetId>('assembled');
  const [finish, setFinish] = useState<FinishId>('sapphire');
  const [activeLayerIndex, setActiveLayerIndex] = useState<number | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  // Keyboard shortcut 'H' to toggle HUD dock
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function handlePresetClick(presetId: ViewPresetId) {
    const preset = getViewPreset(presetId);
    setViewPreset(presetId);
    setExplosion(preset.explosion);
    setActiveLayerIndex(preset.focusLayerIndex);
  }

  const activeLayer = activeLayerIndex !== null ? LAYER_SPECS[activeLayerIndex] : null;

  return (
    <section
      id="studio"
      className="relative w-full min-h-[820px] md:min-h-[760px] h-[94vh] max-h-[960px] overflow-hidden bg-[#090B10] pt-16"
    >
      {/* Full-Bleed 3D WebGL Viewport */}
      <div className="absolute inset-0 z-0">
        <EvopixCanvas
          explosion={explosion}
          finish={finish}
          viewPreset={viewPreset}
          activeLayerIndex={activeLayerIndex}
          onSelectLayer={setActiveLayerIndex}
          photoUrl={heroPhotoUrl}
        />
      </div>

      {/* Measured contrast scrim on left so hero typography remains >= 4.5:1 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-3/5 bg-gradient-to-r from-[#090B10]/90 via-[#090B10]/55 to-transparent z-[1]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#090B10] via-[#090B10]/50 to-transparent z-[1]"
      />

      {/* Left Editorial Proposition (No floating cards obscuring center 3D subject) */}
      <div className="relative z-10 max-w-[1280px] mx-auto h-full px-5 sm:px-8 flex flex-col justify-start md:justify-center pt-8 md:pt-0 pb-64 md:pb-44 pointer-events-none">
        <div className="max-w-lg pointer-events-auto">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-sky-300/90 font-medium tracking-wide mb-4">
            <span>evopix.in</span>
            <span aria-hidden="true">·</span>
            <span>Android</span>
            <span aria-hidden="true">·</span>
            <span>ChromeOS</span>
            <span aria-hidden="true">·</span>
            <span>Windows</span>
          </div>

          <h1
            className="font-display font-bold tracking-tight text-[#F4F6FB] leading-[1.08] mb-5"
            style={{
              fontSize: 'clamp(2.25rem, 4.1vw, 3.75rem)',
              textWrap: 'balance',
            }}
          >
            Desktop-grade layer craft, sculpted in glass.
          </h1>

          <p className="text-base sm:text-[17px] leading-relaxed text-slate-300 max-w-md mb-8">
            Unlimited non-destructive layers, feathered lasso masking, RGB tone curves, and optical
            reflections running natively on-device with zero cloud lag.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#layers"
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-semibold text-[#090B10] bg-sky-400 hover:bg-sky-300 transition-all duration-150 shadow-lg shadow-sky-500/20 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <span>Explore Layer Studio</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onDownloadClick}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-slate-100 glass-over-webgl hover:border-white/30 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span>Get Evopix Free</span>
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-4 sm:bottom-5 inset-x-0 z-30 flex justify-center px-3 pointer-events-none">
        <div
          className="pointer-events-auto w-full max-w-[920px] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: dockCollapsed
              ? 'translateY(calc(100% - 34px))'
              : 'translateY(0)',
          }}
        >
          {/* Dock Collapse Toggle Tab */}
          <div className="flex justify-center mb-1.5">
            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              aria-expanded={!dockCollapsed}
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-medium text-slate-200 glass-over-webgl hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-sky-400" />
                  <span>Show 3D Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-sky-400" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>
          </div>

          {/* Dock Body */}
          <div className="glass-over-webgl rounded-2xl p-3 sm:p-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              {/* View Presets */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/10 overflow-x-auto">
                {VIEW_PRESETS.map((preset) => {
                  const active = viewPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetClick(preset.id)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        active
                          ? 'bg-sky-400 text-[#090B10] font-semibold'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Layer Separation Slider */}
              <div className="flex items-center gap-3 min-w-[180px] flex-1 max-w-xs">
                <label
                  htmlFor="layer-explosion-slider"
                  className="text-xs font-medium text-slate-300 whitespace-nowrap shrink-0"
                >
                  Stack Depth
                </label>
                <input
                  id="layer-explosion-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(explosion * 100)}
                  onChange={(e) => setExplosion(Number(e.target.value) / 100)}
                  className="evopix-slider w-full"
                />
                <span className="font-mono-tabular text-xs text-sky-300 w-9 text-right shrink-0">
                  {Math.round(explosion * 100)}%
                </span>
              </div>

              {/* Glass Material Finish Swatches */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-slate-400 mr-1 hidden sm:inline">Glass</span>
                {FINISH_PRESETS.map((preset) => {
                  const active = finish === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setFinish(preset.id)}
                      aria-label={`Select ${preset.label} finish`}
                      aria-pressed={active}
                      title={preset.label}
                      className={`w-7 h-7 rounded-lg transition-transform duration-150 cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        active
                          ? 'ring-2 ring-white scale-105'
                          : 'opacity-75 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{ backgroundColor: preset.swatchHex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Interactive 5-Layer Inspector Strip */}
            <div className="mt-2.5 pt-2.5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="inline-flex items-center gap-1 text-xs text-slate-400 mr-1 whitespace-nowrap shrink-0">
                  <Layers className="w-3.5 h-3.5 text-sky-400" />
                  Inspect:
                </span>
                {LAYER_SPECS.map((layer) => {
                  const selected = activeLayerIndex === layer.index;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() =>
                        setActiveLayerIndex(selected ? null : layer.index)
                      }
                      aria-pressed={selected}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono-tabular transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        selected
                          ? 'bg-white/20 text-white border border-sky-400/60'
                          : 'bg-white/[0.04] text-slate-300 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      L{layer.index + 1}
                    </button>
                  );
                })}
              </div>

              <div className="text-xs text-slate-300 truncate">
                {activeLayer ? (
                  <span>
                    <strong className="text-white font-semibold">{activeLayer.name}</strong>
                    <span className="mx-1.5 text-slate-500">·</span>
                    <span className="text-sky-300">{activeLayer.blendMode}</span>
                    <span className="mx-1.5 text-slate-500">·</span>
                    <span className="text-slate-400">{activeLayer.role}</span>
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Drag to orbit 3D layers · Click any glass plate or L1–L5 to isolate
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
