export function SecuritySection() {
  return (
    <section id="security" className="py-20 lg:py-24 bg-white border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-crimsonShield">
            Cybersecurity &amp; Grid Resilience
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-2">
            Built to Defend Against MadIoT Grid Attacks
          </h2>
          <p className="text-base sm:text-lg text-slateText mt-3 leading-relaxed">
            High-wattage IoT devices are a prime target for Manipulation of Demand via IoT (MadIoT) botnets. VoltProof enforces multi-layered defense in depth from edge silicon to smart contracts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <div className="rounded-3xl bg-canvas border border-hairline p-7 sm:p-8 flex items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 text-crimsonShield flex items-center justify-center shrink-0">
              <svg className="w-11 h-11" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="22" cy="22" r="14" />
                <path d="M22 14v8l5 3" />
                <path d="M10 10l24 24" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-mono font-semibold text-crimsonShield uppercase">Botnet Mass-Switching</div>
              <h3 className="text-xl font-bold text-ink mt-1">25% Feeder Blast-Radius Cap</h3>
              <p className="text-sm sm:text-base text-slateText mt-2 leading-relaxed">
                Even if an attacker compromises multiple endpoints,{' '}
                <span className="font-mono text-xs text-ink">blast_limiter.py</span> enforces a hard ceiling so no more than 25% of a local transformer’s load can switch within a single dispatch window.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-canvas border border-hairline p-7 sm:p-8 flex items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-royalIndigo flex items-center justify-center shrink-0">
              <svg className="w-11 h-11" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 6L9 11.5v10c0 9 5.5 15.5 13 17.5 7.5-2 13-8.5 13-17.5v-10L22 6z" />
                <path d="M16.5 22.5l3.5 3.5 7.5-8" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-mono font-semibold text-royalIndigo uppercase">Spoofed Meter Readings</div>
              <h3 className="text-xl font-bold text-ink mt-1">Hardware Signing + Anomaly Score</h3>
              <p className="text-sm sm:text-base text-slateText mt-2 leading-relaxed">
                Every reading requires a valid hardware signature and passes peer-feeder statistical checks (
                <span className="font-mono text-xs text-ink">anomaly.py</span>). Rogue nodes claiming fake flex have their trust score slashed immediately.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-canvas border border-hairline p-7 sm:p-8 flex items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amberSolar flex items-center justify-center shrink-0">
              <svg className="w-11 h-11" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 16h16M14 16l4-4M14 16l4 4" />
                <path d="M30 28H14M30 28l-4-4M30 28l-4 4" />
                <rect x="7" y="8" width="30" height="28" rx="6" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-mono font-semibold text-amberSolar uppercase">Command Replay &amp; Tampering</div>
              <h3 className="text-xl font-bold text-ink mt-1">Nonce-Stamped Signed Commands</h3>
              <p className="text-sm sm:text-base text-slateText mt-2 leading-relaxed">
                Every return-path dispatch instruction includes a monotonic nonce, strict timestamp window, and backend signature verified locally on the edge device before any relay actuates.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-canvas border border-hairline p-7 sm:p-8 flex items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emeraldFlex flex items-center justify-center shrink-0">
              <svg className="w-11 h-11" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="11" y="14" width="22" height="16" rx="4" />
                <path d="M33 19h3v6h-3" />
                <path d="M16 19v6M21 19v6" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-mono font-semibold text-emeraldFlex uppercase">Owner Discomfort Protection</div>
              <h3 className="text-xl font-bold text-ink mt-1">Hard Battery &amp; Thermal Floors</h3>
              <p className="text-sm sm:text-base text-slateText mt-2 leading-relaxed">
                Device owners define minimum EV state-of-charge (e.g. 60% by morning) and maximum indoor AC temperature limits. Owner constraints are enforced as hard boundaries that grid commands can never override.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
