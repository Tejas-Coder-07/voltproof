interface HeroSectionProps {
  frequency: number;
}

export function HeroSection({ frequency }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-white pt-16 pb-20 lg:pt-24 lg:pb-28 border-b border-hairline">
      <div className="absolute inset-0 hero-grid-bg pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-canvas border border-hairline text-xs font-mono font-medium text-slateText">
              <span className="w-2 h-2 rounded-full bg-emeraldFlex" />
              <span>Helios Innovation Sprint 2026 &middot; Power in Balance</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-ink leading-[1.08]">
              Turn distributed EVs and inverters into a{' '}
              <span className="text-royalIndigo">tamper-proof</span> virtual power plant.
            </h1>

            <p className="text-lg sm:text-xl text-slateText leading-relaxed max-w-2xl">
              Clean power fluctuates whenever clouds pass over solar feeders. VoltProof combines hardware-signed edge telemetry, AI grid forecasting, and automated smart-contract settlement—balancing the grid without firing up diesel backups.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#sandbox"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-royalIndigo hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
              >
                <span>Try Live Grid Sandbox</span>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </a>
              <a
                href="#architecture"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-canvas text-ink border border-hairline text-sm font-semibold transition"
              >
                <span>Explore Architecture</span>
              </a>
            </div>

            <div className="pt-6 border-t border-hairline grid grid-cols-3 gap-6 max-w-xl">
              <div>
                <div className="text-2xl sm:text-3xl font-bold font-mono text-ink tabular">15–60m</div>
                <div className="text-xs sm:text-sm text-slateText mt-1">Forecast Horizon</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold font-mono text-ink tabular">25%</div>
                <div className="text-xs sm:text-sm text-slateText mt-1">Feeder Blast-Radius Cap</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold font-mono text-emeraldFlex tabular">0</div>
                <div className="text-xs sm:text-sm text-slateText mt-1">Manual Audit Disputes</div>
              </div>
            </div>
          </div>

          {/* Right Column: Floating Live Feeder Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-hairline shadow-xl shadow-slate-900/5 p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-hairline">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emeraldFlex flex items-center justify-center">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M22 12h-4l-3 9L9 3l-3 9H2" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-slateText">BENGALURU SUBSTATION FEEDER</div>
                    <div className="text-sm font-bold font-mono text-ink">BLR-KOR-11kV</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-mono font-semibold text-emeraldFlex tabular">
                  <span className="w-2 h-2 rounded-full bg-emeraldFlex animate-pulse" />
                  <span>{frequency.toFixed(2)} Hz</span>
                </div>
              </div>

              <div className="rounded-2xl bg-canvas border border-hairline p-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-ink">Transient Load Shaving</span>
                  <span className="font-mono text-emeraldFlex font-semibold">Δ -15.4 kW Verified</span>
                </div>
                <svg className="w-full h-32" viewBox="0 0 360 110" fill="none">
                  <defs>
                    <linearGradient id="heroCurveFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#059669" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#059669" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <g stroke="#E2E8F0" strokeWidth="1">
                    <line x1="0" y1="25" x2="360" y2="25" />
                    <line x1="0" y1="55" x2="360" y2="55" />
                    <line x1="0" y1="85" x2="360" y2="85" />
                  </g>
                  <path d="M 95 42 Q 165 18 240 36 L 240 68 Q 165 62 95 42 Z" fill="url(#heroCurveFill)" />
                  <path
                    d="M 10 46 Q 60 44 95 42 Q 165 18 240 36 Q 295 44 350 42"
                    stroke="#94A3B8"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <path
                    d="M 10 46 Q 60 44 95 42 Q 165 62 240 68 Q 295 48 350 44"
                    stroke="#059669"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 10 28 Q 75 30 115 62 Q 175 86 235 58 Q 295 30 350 28"
                    stroke="#D97706"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="flex items-center justify-between text-[11px] font-mono text-slateText mt-1">
                  <span>T-15m</span>
                  <span className="text-amberSolar">Cloud Transient</span>
                  <span>Now</span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emeraldFlex">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    ON-CHAIN SETTLEMENT RECEIPT
                  </span>
                  <span className="text-xs font-mono font-bold text-ink tabular">+38.5 VFC (₹30.80)</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slateText">
                  <span>
                    Asset: <strong className="text-ink">Tata Nexon EV (EV-01)</strong>
                  </span>
                  <span className="font-mono text-[11px]">ECDSA P-256</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200/80 font-mono text-[11px] text-slateText truncate">
                  Registry Hash: <span className="text-ink">0x9f82c41a88e0b31d...7e19b04d</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
