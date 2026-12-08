export function RoadmapFooter() {
  return (
    <>
      <section className="py-20 lg:py-24 bg-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-royalIndigo">
              Deployment Roadmap
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-2">
              From Round 2 Prototype to Feeder-Scale Grid Rollout
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-3xl bg-white border-2 border-royalIndigo/30 p-7 relative">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-lg bg-blue-50 text-royalIndigo font-mono text-xs font-semibold">
                  STAGE 01 &middot; NOW
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emeraldFlex animate-pulse" />
              </div>
              <h3 className="text-xl font-bold text-ink">Local Simulation &amp; Round 2 Demo</h3>
              <p className="text-sm text-slateText mt-2.5 leading-relaxed">
                Full-stack local prototype running LightGBM forecasting, FastAPI orchestrator, Hardhat Solidity contracts, edge device simulators, and live MadIoT attack defense.
              </p>
            </div>

            <div className="rounded-3xl bg-white border border-hairline p-7">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-lg bg-canvas text-slateText border border-hairline font-mono text-xs font-semibold">
                  STAGE 02 &middot; PILOT
                </span>
              </div>
              <h3 className="text-xl font-bold text-ink">Bengaluru Apartment &amp; Tech Campus Pilot</h3>
              <p className="text-sm text-slateText mt-2.5 leading-relaxed">
                Deploy ESP32 SignEdge gateways across shared EV charging bays and rooftop solar inverters in a Bengaluru gated community or tech park without replacing utility meters.
              </p>
            </div>

            <div className="rounded-3xl bg-white border border-hairline p-7">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-lg bg-canvas text-slateText border border-hairline font-mono text-xs font-semibold">
                  STAGE 03 &middot; SCALE
                </span>
              </div>
              <h3 className="text-xl font-bold text-ink">DISCOM Feeder-Level Rollout</h3>
              <p className="text-sm text-slateText mt-2.5 leading-relaxed">
                Integrate directly with local distribution utilities (BESCOM / DISCOMs) for automated peak-shaving incentives, transformer congestion relief, and verified carbon credits.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-white border-t border-hairline py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-ink text-white flex items-center justify-center">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M12 2L4 5.5v6.2c0 5.3 3.4 10.1 8 11.3 4.6-1.2 8-6 8-11.3V5.5L12 2z" />
                <path d="M12.5 7.5L9 13h3.5l-1 4.5L15 12h-3.5l1-4.5z" fill="#10B981" stroke="none" />
              </svg>
            </div>
            <span className="text-sm font-bold text-ink">VoltProof</span>
            <span className="text-xs text-slateText">&middot; Proof-of-Flex Virtual Power Plant</span>
          </div>

          <div className="text-xs font-mono text-slateText text-center sm:text-right">
            Built by <strong className="text-ink">Team CryptoNet</strong> &middot; Helios Innovation Sprint 2026 &middot; Track: Power in Balance
          </div>
        </div>
      </footer>
    </>
  );
}
