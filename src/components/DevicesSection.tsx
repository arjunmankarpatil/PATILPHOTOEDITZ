import { FormEvent, RefObject, useState } from 'react';
import { CheckCircle2, Smartphone, Tablet, Monitor } from 'lucide-react';
import { PlatformId, validateDownloadRequest } from '../utils/compositor';

interface DevicesSectionProps {
  tabletPhotoUrl: string;
  emailInputRef: RefObject<HTMLInputElement | null>;
}

const PLATFORMS: {
  id: PlatformId;
  label: string;
  version: string;
  detail: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: 'android',
    label: 'Android',
    version: 'Android 10+ · ARM64 GPU',
    detail: 'Full touch-optimized layer dock, stylus pressure curves, and instant camera RAW import.',
    icon: Smartphone,
  },
  {
    id: 'chromeos',
    label: 'Tablet & ChromeOS',
    version: 'Large Screen · Stylus & Trackpad',
    detail: 'Desktop-class multi-panel canvas layout with keyboard shortcuts and external display support.',
    icon: Tablet,
  },
  {
    id: 'windows',
    label: 'Windows Desktop',
    version: 'Windows 11 · Cross-Project Sync',
    detail: 'Open the exact same multi-layer project package seamlessly on high-DPI studio monitors.',
    icon: Monitor,
  },
];

export function DevicesSection({ tabletPhotoUrl, emailInputRef }: DevicesSectionProps) {
  const [platform, setPlatform] = useState<PlatformId>('android');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const selectedPlatform = PLATFORMS.find((p) => p.id === platform) ?? PLATFORMS[0];

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const check = validateDownloadRequest(email, platform);
    if (!check.valid) {
      setError(check.error ?? 'Please check your email address.');
      return;
    }
    setError(null);
    setSubmittedEmail(email.trim());
    setEmail('');
  }

  return (
    <section id="devices" className="relative py-24 sm:py-28 px-5 sm:px-8 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-1/4 w-[420px] h-[420px] rounded-full bg-sky-500/15 blur-[130px]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto glass-panel rounded-3xl p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Showcase Media (6 cols) */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs sm:text-sm text-sky-400 font-medium mb-2.5">
                Cross-Device Continuity · evopix.in
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4"
                style={{ textWrap: 'balance' }}
              >
                Start on your phone. Finish on a studio display.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Every brush stroke, mask, and curve travels cleanly inside a compact Evopix project
                file across Android phones, tablets, ChromeOS, and Windows.
              </p>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-[16/9] bg-slate-900">
              {!imgFailed ? (
                <img
                  src={tabletPhotoUrl}
                  alt="Evopix studio tablet on brushed aluminum stand"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center text-sm text-slate-400">
                  Evopix Cross-Device Studio
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/70 via-transparent to-transparent"
              />
            </div>
          </div>

          {/* Right Platform Selector & Download Request Form (6 cols) */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <span className="block text-xs font-medium text-slate-400 mb-3">
                Choose your primary workspace
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
                {PLATFORMS.map((item) => {
                  const Icon = item.icon;
                  const active = platform === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPlatform(item.id);
                        setSubmittedEmail(null);
                      }}
                      aria-pressed={active}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        active
                          ? 'bg-sky-400/15 border-sky-400/60 text-white'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 mb-2 ${
                          active ? 'text-sky-300' : 'text-slate-400'
                        }`}
                      />
                      <div className="text-sm font-semibold whitespace-nowrap">
                        {item.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
                <div className="text-xs font-mono-tabular text-sky-300 mb-1">
                  {selectedPlatform.version}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedPlatform.detail}
                </p>
              </div>
            </div>

            {/* Download / Release Notification Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl bg-black/25 border border-white/10 p-5 space-y-4"
            >
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Get the {selectedPlatform.label} build link
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Receive the direct installer link and release changelog for {selectedPlatform.label}.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label htmlFor="evopix-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    ref={emailInputRef}
                    id="evopix-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="you@domain.com"
                    aria-invalid={Boolean(error)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#090B10] bg-sky-400 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  Send Download Link
                </button>
              </div>

              {error && (
                <p role="alert" className="text-xs text-rose-300 font-medium">
                  {error}
                </p>
              )}

              {submittedEmail && !error && (
                <div
                  role="status"
                  className="flex items-center gap-2 text-xs text-emerald-300 font-medium bg-emerald-500/10 border border-emerald-400/25 rounded-lg px-3.5 py-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Installer link for {selectedPlatform.label} queued for {submittedEmail}.
                  </span>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
