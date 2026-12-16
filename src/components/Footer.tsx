export function Footer() {
  return (
    <footer className="border-t border-white/10 py-10 px-5 sm:px-8 bg-[#090B10]">
      <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm text-slate-400">
        <div className="flex items-center gap-3">
          <span className="font-display font-bold text-white tracking-tight">evopix</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>evopix.in</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs">
          <a href="#studio" className="hover:text-white transition-colors">
            3D Studio
          </a>
          <a href="#layers" className="hover:text-white transition-colors">
            Layer Compositor
          </a>
          <a href="#workflow" className="hover:text-white transition-colors">
            Capabilities
          </a>
          <a href="#devices" className="hover:text-white transition-colors">
            Devices
          </a>
        </nav>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Evopix. Precision layer editing on-device.
        </p>
      </div>
    </footer>
  );
}
