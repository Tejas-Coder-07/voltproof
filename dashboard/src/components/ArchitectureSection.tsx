import { ARCH_STAGE_DETAILS, ScenarioMode } from '../data/voltproofData';

interface ArchitectureSectionProps {
  selectedStage: number;
  onSelectStage: (index: number) => void;
  scenario: ScenarioMode;
}

export function ArchitectureSection({ selectedStage, onSelectStage, scenario }: ArchitectureSectionProps) {
  const activeBorderClasses = [
    'border-2 border-royalIndigo bg-white shadow-sm',
    'border-2 border-amberSolar bg-white shadow-sm',
    'border-2 border-crimsonShield bg-white shadow-sm',
    'border-2 border-emeraldFlex bg-white shadow-sm',
  ];

  const cardClass = (idx: number) =>
    selectedStage === idx
      ? `lg:col-span-2 text-left cursor-pointer rounded-2xl ${activeBorderClasses[idx]} p-6 transition-all flex flex-col justify-between`
      : 'lg:col-span-2 text-left cursor-pointer rounded-2xl border border-hairline bg-white hover:border-slate-300 p-6 transition-all flex flex-col justify-between';

  const info = ARCH_STAGE_DETAILS[selectedStage];
  const lineFlowClass = scenario === 'cloud' ? 'flow-line-active' : '';

  return (
    <section id="architecture" className="py-20 lg:py-24 bg-canvas border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-royalIndigo">
              System Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-2">
              Four-Layer Zero-Trust Energy Stack
            </h2>
            <p className="text-base text-slateText mt-2 max-w-2xl">
              Click any architectural layer below to inspect its underlying cryptographic protocol, machine learning model, and production runtime stack.
            </p>
          </div>
          <div className="text-xs font-mono text-slateText bg-white px-3.5 py-2 rounded-xl border border-hairline">
            Closed-Loop Control &middot; &lt; 250ms End-to-End Settlement
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch">
          {/* Node 1 */}
          <button type="button" onClick={() => onSelectStage(0)} className={cardClass(0)}>
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-royalIndigo flex items-center justify-center">
                  <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="12" y="12" width="24" height="24" rx="5" />
                    <path d="M18 6v6M30 6v6M18 36v6M30 36v6M6 18h6M6 30h6M36 18h6M36 30h6" />
                    <circle cx="21" cy="24" r="3" />
                    <path d="M24 24h7v3M28 24v2" />
                  </svg>
                </div>
                <span className="text-xs font-mono font-semibold text-royalIndigo bg-blue-50 px-2.5 py-1 rounded-md">01</span>
              </div>
              <h3 className="text-lg font-bold text-ink">SignEdge Agents</h3>
              <p className="text-sm text-slateText mt-2 leading-relaxed">
                ESP32 &amp; Pi edge nodes sign 1s meter readings with hardware ECDSA P-256 keys.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-hairline text-xs font-mono text-slateText flex justify-between">
              <span>Attestation</span>
              <span className="text-ink font-semibold">ECDSA P-256</span>
            </div>
          </button>

          {/* Connector 1 -> 2 */}
          <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
            <svg className="w-full h-8" viewBox="0 0 60 24" fill="none">
              <line className={lineFlowClass} x1="2" y1="12" x2="50" y2="12" stroke="#2563EB" strokeWidth="2" />
              <path d="M45 6L53 12L45 18" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Node 2 */}
          <button type="button" onClick={() => onSelectStage(1)} className={cardClass(1)}>
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amberSolar flex items-center justify-center">
                  <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M24 8v32M16 40h16M10 16h28" />
                    <path d="M10 16l-5 11h10l-5-11z" />
                    <path d="M38 16l-5 11h10l-5-11z" />
                    <circle cx="24" cy="12" r="3" />
                  </svg>
                </div>
                <span className="text-xs font-mono font-semibold text-slateText bg-canvas px-2.5 py-1 rounded-md">02</span>
              </div>
              <h3 className="text-lg font-bold text-ink">ForecastML &amp; DispatchFair</h3>
              <p className="text-sm text-slateText mt-2 leading-relaxed">
                LightGBM predicts 15–60m grid gaps &amp; optimizes load within owner comfort floors.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-hairline text-xs font-mono text-slateText flex justify-between">
              <span>Engine</span>
              <span className="text-ink font-semibold">LightGBM + LP</span>
            </div>
          </button>

          {/* Connector 2 -> 3 */}
          <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
            <svg className="w-full h-8" viewBox="0 0 60 24" fill="none">
              <line className={lineFlowClass} x1="2" y1="12" x2="50" y2="12" stroke="#D97706" strokeWidth="2" />
              <path d="M45 6L53 12L45 18" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Node 3 */}
          <button type="button" onClick={() => onSelectStage(2)} className={cardClass(2)}>
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-14 h-14 rounded-2xl bg-red-50 text-crimsonShield flex items-center justify-center">
                  <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M24 6L9 12v11c0 10.5 6.4 17.8 15 20 8.6-2.2 15-9.5 15-20V12L24 6z" />
                    <path d="M17.5 24.5l4.5 4.5 9-9.5" />
                  </svg>
                </div>
                <span className="text-xs font-mono font-semibold text-slateText bg-canvas px-2.5 py-1 rounded-md">03</span>
              </div>
              <h3 className="text-lg font-bold text-ink">MadIoT Zero-Trust Guard</h3>
              <p className="text-sm text-slateText mt-2 leading-relaxed">
                Nonce verification, anomaly detection, and 25% feeder blast-radius limiter.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-hairline text-xs font-mono text-slateText flex justify-between">
              <span>Feeder Cap</span>
              <span className="text-ink font-semibold">25.0% Max</span>
            </div>
          </button>

          {/* Connector 3 -> 4 */}
          <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
            <svg className="w-full h-8" viewBox="0 0 60 24" fill="none">
              <line className={lineFlowClass} x1="2" y1="12" x2="50" y2="12" stroke="#059669" strokeWidth="2" />
              <path d="M45 6L53 12L45 18" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Node 4 */}
          <button type="button" onClick={() => onSelectStage(3)} className={cardClass(3)}>
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emeraldFlex flex items-center justify-center">
                  <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="8" y="10" width="16" height="16" rx="4" />
                    <rect x="24" y="22" width="16" height="16" rx="4" />
                    <path d="M20 20l8 8" />
                    <path d="M13 18h6M29 30h6" />
                  </svg>
                </div>
                <span className="text-xs font-mono font-semibold text-slateText bg-canvas px-2.5 py-1 rounded-md">04</span>
              </div>
              <h3 className="text-lg font-bold text-ink">Proof-of-Flex Ledger</h3>
              <p className="text-sm text-slateText mt-2 leading-relaxed">
                Privacy-preserving SHA-256 hashes + Solidity auto-settlement bill credits.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-hairline text-xs font-mono text-slateText flex justify-between">
              <span>Contracts</span>
              <span className="text-ink font-semibold">Solidity / EVM</span>
            </div>
          </button>
        </div>

        {/* Technical Specification Panel */}
        <div className="mt-6 rounded-2xl bg-white border border-hairline p-6 sm:p-7 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold ${info.badgeClass}`}>
                  {info.badge}
                </span>
                <span className="font-mono text-xs text-slateText">{info.files}</span>
              </div>
              <h4 className="text-xl font-bold text-ink">{info.title}</h4>
              <p className="text-sm sm:text-base text-slateText leading-relaxed">{info.desc}</p>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-4 shrink-0 bg-canvas p-4 rounded-xl border border-hairline font-mono text-xs">
              <div>
                <div className="text-slateText text-[10px]">TECH STACK</div>
                <div className="font-semibold text-ink mt-1">{info.stack}</div>
              </div>
              <div className="hidden sm:block h-8 w-px bg-hairline" />
              <div>
                <div className="text-slateText text-[10px]">CRYPTO / ENGINE</div>
                <div className="font-semibold text-royalIndigo mt-1">{info.proto}</div>
              </div>
              <div className="hidden sm:block h-8 w-px bg-hairline" />
              <div>
                <div className="text-slateText text-[10px]">VERIFICATION</div>
                <div className="font-semibold text-emeraldFlex mt-1">{info.lat}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
