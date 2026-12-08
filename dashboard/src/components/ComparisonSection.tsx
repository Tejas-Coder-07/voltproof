export function ComparisonSection() {
  return (
    <section id="how-it-works" className="py-20 lg:py-24 bg-canvas border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-royalIndigo">
            Why Existing VPPs Stall
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-2">
            The missing piece in clean grid balancing isn’t forecasting. It’s cryptographic trust.
          </h2>
          <p className="text-base sm:text-lg text-slateText mt-3 leading-relaxed">
            Utilities hesitate to rely on residential EV chargers and inverters because self-reported meter logs are easy to spoof and centralized control servers create massive cyber-attack targets.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Left Card: Legacy VPP Bottlenecks */}
          <div className="rounded-3xl bg-white border border-hairline p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 text-slateText text-xs font-mono font-semibold mb-6">
                LEGACY DEMAND RESPONSE
              </div>
              <h3 className="text-2xl font-bold text-ink mb-6">Unverified Data &amp; Diesel Fallbacks</h3>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amberSolar flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-ink">Emergency Fossil-Fuel Peakers</h4>
                    <p className="text-sm text-slateText mt-1 leading-relaxed">
                      When passing clouds drop solar output within minutes, DISCOMs fire up expensive coal and diesel generators to avoid feeder brownouts.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-hairline text-slateText flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-ink">Untrusted Self-Reported Telemetry</h4>
                    <p className="text-sm text-slateText mt-1 leading-relaxed">
                      Standard cloud APIs trust unverified meter numbers, leading to spoofed curtailment claims, months-long manual audits, and disputed bill credits.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-crimsonShield flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-ink">Centralized Botnet Vulnerability (MadIoT)</h4>
                    <p className="text-sm text-slateText mt-1 leading-relaxed">
                      Compromising a single aggregator allows attackers to toggle thousands of high-wattage EV chargers simultaneously and destabilize grid frequency.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Card: VoltProof Stack */}
          <div className="rounded-3xl bg-white border-2 border-royalIndigo/20 shadow-sm p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-50 text-royalIndigo text-xs font-mono font-semibold mb-6">
                VOLTPROOF PROOF-OF-FLEX
              </div>
              <h3 className="text-2xl font-bold text-ink mb-6">Hardware-Signed, Owner-Safe &amp; Auto-Settled</h3>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emeraldFlex flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-ink">Hardware-Signed Edge Readings (SignEdge)</h4>
                    <p className="text-sm text-slateText mt-1 leading-relaxed">
                      ESP32 and Raspberry Pi edge agents sign every kilowatt-hour delta at the source using ECDSA P-256 keys, making meter tampering mathematically detectable.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-royalIndigo flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-ink">Owner-First Dispatch &amp; Privacy Hashes</h4>
                    <p className="text-sm text-slateText mt-1 leading-relaxed">
                      DispatchFair never crosses owner battery or AC comfort floors. Only SHA-256 proof hashes go on-chain—keeping household power habits completely private.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emeraldFlex flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-ink">Feeder Blast-Radius Caps &amp; Instant Credits</h4>
                    <p className="text-sm text-slateText mt-1 leading-relaxed">
                      Circuit breakers cap simultaneous load switching at 25% per feeder while Solidity smart contracts automatically mint FlexCredit bill discounts.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
