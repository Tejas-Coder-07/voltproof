import { useMemo } from 'react';
import {
  FleetDevice,
  InspectorTab,
  ProofRecord,
  ScenarioMode,
  SecurityEvent,
  TelemetryPoint,
} from '../data/voltproofData';

interface SandboxSectionProps {
  scenario: ScenarioMode;
  onSelectScenario: (mode: ScenarioMode) => void;
  frequency: number;
  solarKw: number;
  windKw: number;
  shavedKw: number;
  dieselSavedL: number;
  blastPct: number;
  telemetry: TelemetryPoint[];
  pipelineStep: number;
  pipelineSubLabels: Record<number, string>;
  activeTab: InspectorTab;
  onSwitchTab: (tab: InspectorTab) => void;
  devices: FleetDevice[];
  onUpdateSlider: (index: number, value: number) => void;
  securityEvents: SecurityEvent[];
  proofs: ProofRecord[];
  creditsVfc: number;
}

export function SandboxSection({
  scenario,
  onSelectScenario,
  frequency,
  solarKw,
  windKw,
  shavedKw,
  dieselSavedL,
  blastPct,
  telemetry,
  pipelineStep,
  pipelineSubLabels,
  activeTab,
  onSwitchTab,
  devices,
  onUpdateSlider,
  securityEvents,
  proofs,
  creditsVfc,
}: SandboxSectionProps) {
  const totalSupply = solarKw + windKw;
  const eligibleCount = devices.filter((d) => d.eligible).length;

  const chartPaths = useMemo(() => {
    if (telemetry.length < 2) {
      return { supplyD: '', baseD: '', actualD: '', areaD: '' };
    }
    const startX = 52;
    const endX = 702;
    const stepX = (endX - startX) / (telemetry.length - 1);

    const mapY = (kw: number) => {
      const clamped = Math.max(20, Math.min(100, kw));
      return 212 - ((clamped - 20) / 80) * 184;
    };

    let supplyD = '';
    let baseD = '';
    let actualD = '';
    const areaTop: string[] = [];
    const areaBottom: string[] = [];

    telemetry.forEach((pt, idx) => {
      const x = +(startX + idx * stepX).toFixed(1);
      const ySup = +mapY(pt.supply).toFixed(1);
      const yBase = +mapY(pt.baseline).toFixed(1);
      const yAct = +mapY(pt.actual).toFixed(1);

      supplyD += idx === 0 ? `M ${x} ${ySup}` : ` L ${x} ${ySup}`;
      baseD += idx === 0 ? `M ${x} ${yBase}` : ` L ${x} ${yBase}`;
      actualD += idx === 0 ? `M ${x} ${yAct}` : ` L ${x} ${yAct}`;

      areaTop.push(`${x} ${yBase}`);
      areaBottom.unshift(`${x} ${yAct}`);
    });

    return {
      supplyD,
      baseD,
      actualD,
      areaD: `M ${areaTop.join(' L ')} L ${areaBottom.join(' L ')} Z`,
    };
  }, [telemetry]);

  const pipelineSteps = [
    { num: 1, tag: '01 BASELINE', title: 'AI Estimate' },
    { num: 2, tag: '02 COMMAND', title: 'Signed Cmd' },
    { num: 3, tag: '03 RESPOND', title: 'Edge Shift' },
    { num: 4, tag: '04 PROVE', title: 'On-Chain Hash' },
    { num: 5, tag: '05 SETTLE', title: 'VFC Settled' },
  ];

  const stepperPill =
    pipelineStep === 0
      ? {
          text: 'STANDBY · READY',
          cls: 'px-3 py-1 rounded-full text-xs font-mono font-semibold bg-canvas border border-hairline text-slateText',
        }
      : pipelineStep < 5
        ? {
            text: `STEP 0${pipelineStep} / 05 EXECUTING`,
            cls: 'px-3 py-1 rounded-full text-xs font-mono font-semibold bg-amber-50 border border-amber-200 text-amberSolar',
          }
        : {
            text: 'SETTLED ON-CHAIN',
            cls: 'px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-50 border border-emerald-200 text-emeraldFlex',
          };

  return (
    <section id="sandbox" className="py-20 lg:py-24 bg-white border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-emeraldFlex">
              Interactive Live Sandbox
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-2">
              Test VoltProof on a Live Feeder Simulation
            </h2>
            <p className="text-base text-slateText mt-2 max-w-2xl">
              Trigger a passing solar cloud dip, adjust owner EV battery floors, or launch a simulated MadIoT spoofing attack right inside the operator console below.
            </p>
          </div>
        </div>

        {/* Browser Window Product Frame */}
        <div className="rounded-3xl border border-hairline bg-canvas shadow-xl shadow-slate-900/5 overflow-hidden">
          {/* Browser Top Chrome & Scenario Controls */}
          <div className="bg-white border-b border-hairline px-4 sm:px-6 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-slate-200" />
                <span className="w-3 h-3 rounded-full bg-slate-200" />
                <span className="w-3 h-3 rounded-full bg-slate-200" />
              </div>
              <div className="px-3.5 py-1.5 rounded-lg bg-canvas border border-hairline font-mono text-xs text-slateText flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emeraldFlex animate-pulse" />
                <span>console.voltproof.energy / feeder / BLR-KOR-11kV</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 bg-canvas p-1.5 rounded-2xl border border-hairline">
              <button
                type="button"
                onClick={() => onSelectScenario('normal')}
                className={
                  scenario === 'normal'
                    ? 'cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-ink text-white shadow-xs transition flex items-center gap-2'
                    : 'cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-ink hover:bg-white transition flex items-center gap-2'
                }
              >
                <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span>Normal Grid</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectScenario('cloud')}
                className={
                  scenario === 'cloud'
                    ? 'cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amberSolar text-white shadow-xs transition flex items-center gap-2'
                    : 'cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-ink hover:bg-amber-50 transition flex items-center gap-2'
                }
              >
                <svg
                  className={`w-4 h-4 ${scenario === 'cloud' ? 'text-white' : 'text-amberSolar'}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                  />
                </svg>
                <span>Simulate Cloud Dip (-38% Solar)</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectScenario('attack')}
                className={
                  scenario === 'attack'
                    ? 'cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-crimsonShield text-white shadow-xs transition flex items-center gap-2'
                    : 'cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-ink hover:bg-red-50 transition flex items-center gap-2'
                }
              >
                <svg
                  className={`w-4 h-4 ${scenario === 'attack' ? 'text-white' : 'text-crimsonShield'}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <span>Test MadIoT Attack</span>
              </button>
            </div>
          </div>

          {/* Sandbox Inner Grid */}
          <div className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT 7 COLS */}
            <div className="xl:col-span-7 space-y-6">
              {/* Telemetry Chart Card */}
              <div className="bg-white rounded-2xl border border-hairline p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-base sm:text-lg font-bold text-ink">Real-Time Feeder Telemetry</h3>
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 font-mono text-xs font-semibold text-emeraldFlex tabular">
                        {frequency.toFixed(2)} Hz
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slateText mt-0.5">
                      Solar generation vs. unmanaged demand and protected load shaving
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="text-[10px] font-mono text-amberSolar uppercase">Clean Supply</div>
                      <div className="text-sm font-bold font-mono text-ink tabular">{totalSupply.toFixed(1)} kW</div>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="text-[10px] font-mono text-emeraldFlex uppercase">Shaved Flex</div>
                      <div className="text-sm font-bold font-mono text-emeraldFlex tabular">{shavedKw.toFixed(1)} kW</div>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-canvas border border-hairline">
                      <div className="text-[10px] font-mono text-slateText uppercase">Diesel Offset</div>
                      <div className="text-sm font-bold font-mono text-ink tabular">{dieselSavedL.toFixed(1)} L</div>
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slateText mb-3">
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-1 rounded-full bg-amberSolar inline-block" /> Solar + Wind Supply
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" /> Unmanaged Baseline
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-1 rounded-full bg-emeraldFlex inline-block" /> Shifted Actual Load
                  </span>
                </div>

                {/* SVG Chart */}
                <div className="relative w-full h-[240px] rounded-xl bg-canvas border border-hairline overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 720 240" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="shavedAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#059669" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#059669" stopOpacity="0.03" />
                      </linearGradient>
                    </defs>
                    <g stroke="#E2E8F0" strokeWidth="1">
                      <line x1="48" y1="28" x2="704" y2="28" />
                      <line x1="48" y1="74" x2="704" y2="74" />
                      <line x1="48" y1="120" x2="704" y2="120" />
                      <line x1="48" y1="166" x2="704" y2="166" />
                      <line x1="48" y1="212" x2="704" y2="212" />
                    </g>
                    <g fill="#64748B" fontFamily="JetBrains Mono, monospace" fontSize="11">
                      <text x="8" y="32">100kW</text>
                      <text x="14" y="78">80kW</text>
                      <text x="14" y="124">60kW</text>
                      <text x="14" y="170">40kW</text>
                      <text x="14" y="216">20kW</text>
                    </g>
                    <path d={chartPaths.areaD} fill="url(#shavedAreaGrad)" />
                    <path d={chartPaths.baseD} fill="none" stroke="#94A3B8" strokeWidth="2.2" strokeDasharray="6 5" />
                    <path
                      d={chartPaths.supplyD}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={chartPaths.actualD}
                      fill="none"
                      stroke="#059669"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {scenario === 'cloud' && (
                    <div className="absolute top-3 right-3 bg-white/95 border border-amber-300 rounded-xl px-3.5 py-2.5 shadow-sm max-w-[265px]">
                      <div className="flex items-center gap-2 text-xs font-bold text-amberSolar">
                        <span className="w-2 h-2 rounded-full bg-amberSolar animate-ping" />
                        Cloud Transient (-38% Solar)
                      </div>
                      <p className="text-xs text-slateText mt-1 leading-snug">
                        DispatchFair shaved <strong className="text-ink font-mono">{shavedKw.toFixed(1)} kW</strong> within owner floors—zero diesel generators started.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* 5-Step Proof-of-Flex Execution Bar */}
              <div className="bg-white rounded-2xl border border-hairline p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-bold text-ink">5-Step Proof-of-Flex Pipeline</h3>
                    <p className="text-xs text-slateText mt-0.5">
                      Verified Delta:{' '}
                      <span className="font-mono text-ink bg-canvas px-2 py-0.5 rounded border border-hairline">
                        Flex (kWh) = Baseline − Actual
                      </span>
                    </p>
                  </div>
                  <span className={stepperPill.cls}>{stepperPill.text}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {pipelineSteps.map((s) => {
                    const isDone = pipelineStep > 0 && (s.num < pipelineStep || pipelineStep === 5);
                    const isActive = pipelineStep === s.num && pipelineStep !== 5;
                    const isDim = pipelineStep > 0 && s.num > pipelineStep;

                    const boxClass = isDone
                      ? 'rounded-xl border border-emerald-300 bg-emerald-50/45 p-3.5 text-center transition-all'
                      : isActive
                        ? 'rounded-xl border-2 border-royalIndigo bg-white p-3.5 text-center shadow-2xs transition-all'
                        : isDim
                          ? 'rounded-xl border border-hairline bg-canvas p-3.5 text-center opacity-55 transition-all'
                          : 'rounded-xl border border-hairline bg-canvas p-3.5 text-center transition-all';

                    const tagClass = isDone
                      ? 'text-[10px] font-mono font-bold text-emeraldFlex'
                      : isActive
                        ? 'text-[10px] font-mono font-bold text-royalIndigo'
                        : 'text-[10px] font-mono font-bold text-slateText';

                    return (
                      <div key={s.num} className={`${s.num === 5 ? 'col-span-2 sm:col-span-1 ' : ''}${boxClass}`}>
                        <div className={tagClass}>{s.tag}</div>
                        <div className="text-xs font-bold text-ink mt-1">{s.title}</div>
                        <div className="text-[11px] font-mono text-slateText mt-1">{pipelineSubLabels[s.num]}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLS: TABBED INSPECTOR */}
            <div className="xl:col-span-5 bg-white rounded-2xl border border-hairline p-5 sm:p-6">
              <div className="grid grid-cols-3 gap-1.5 bg-canvas p-1.5 rounded-xl border border-hairline mb-5">
                <button
                  type="button"
                  onClick={() => onSwitchTab('devices')}
                  className={
                    activeTab === 'devices'
                      ? 'cursor-pointer py-2 px-2.5 rounded-lg text-xs font-semibold bg-white text-ink shadow-2xs transition flex items-center justify-center gap-1.5'
                      : 'cursor-pointer py-2 px-2.5 rounded-lg text-xs font-semibold text-slateText hover:text-ink transition flex items-center justify-center gap-1.5'
                  }
                >
                  <span className="w-2 h-2 rounded-full bg-emeraldFlex" />
                  <span>Edge Fleet</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSwitchTab('security')}
                  className={
                    activeTab === 'security'
                      ? 'cursor-pointer py-2 px-2.5 rounded-lg text-xs font-semibold bg-white text-ink shadow-2xs transition flex items-center justify-center gap-1.5'
                      : 'cursor-pointer py-2 px-2.5 rounded-lg text-xs font-semibold text-slateText hover:text-ink transition flex items-center justify-center gap-1.5'
                  }
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      scenario === 'attack'
                        ? 'bg-crimsonShield animate-ping'
                        : scenario === 'cloud'
                          ? 'bg-emeraldFlex'
                          : 'bg-slate-300'
                    }`}
                  />
                  <span>Cyber Guard</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSwitchTab('proofs')}
                  className={
                    activeTab === 'proofs'
                      ? 'cursor-pointer py-2 px-2.5 rounded-lg text-xs font-semibold bg-white text-ink shadow-2xs transition flex items-center justify-center gap-1.5'
                      : 'cursor-pointer py-2 px-2.5 rounded-lg text-xs font-semibold text-slateText hover:text-ink transition flex items-center justify-center gap-1.5'
                  }
                >
                  <span className="w-2 h-2 rounded-full bg-royalIndigo" />
                  <span>Ledger</span>
                </button>
              </div>

              {/* TAB 1: EDGE FLEET */}
              {activeTab === 'devices' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-ink">Edge Fleet &amp; Owner Limits</h4>
                      <p className="text-xs text-slateText mt-0.5">Drag sliders—DispatchFair never violates owner floors.</p>
                    </div>
                    <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emeraldFlex border border-emerald-200 tabular">
                      {eligibleCount} / {devices.length} Eligible
                    </span>
                  </div>

                  <div className="space-y-3">
                    {devices.map((d, idx) => {
                      const isCurtailed = scenario === 'cloud' && Boolean(d.eligible);
                      return (
                        <div
                          key={d.id}
                          className={`rounded-xl border ${
                            !d.eligible
                              ? 'border-amber-200 bg-amber-50/20'
                              : isCurtailed
                                ? 'border-emerald-200 bg-emerald-50/25'
                                : 'border-hairline bg-canvas/60'
                          } p-3.5 transition-all`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <h5 className="text-xs sm:text-sm font-bold text-ink">{d.name}</h5>
                                {!d.eligible ? (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-amber-50 text-amberSolar border border-amber-200">
                                    OWNER PROTECTED
                                  </span>
                                ) : isCurtailed ? (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-emerald-50 text-emeraldFlex border border-emerald-200">
                                    FLEX -{(d.baselineKw - d.liveKw).toFixed(1)} kW
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-canvas text-slateText border border-hairline">
                                    READY
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slateText mt-0.5">{d.subtitle}</p>
                            </div>
                            <div className="text-right font-mono shrink-0">
                              <div
                                className={`text-xs sm:text-sm font-bold ${
                                  isCurtailed ? 'text-emeraldFlex' : 'text-ink'
                                } tabular`}
                              >
                                {d.liveKw.toFixed(1)} kW
                              </div>
                              <div className="text-[10px] text-slateText tabular">Base {d.baselineKw.toFixed(1)}</div>
                            </div>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-hairline/80">
                            <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                              <span className="text-slateText">
                                Owner Floor: <strong className="text-ink tabular">{d.floorVal}{d.unit}</strong>
                              </span>
                              <span className="text-slateText">
                                Live:{' '}
                                <strong className={`${!d.eligible ? 'text-amberSolar' : 'text-emeraldFlex'} tabular`}>
                                  {d.currentVal}{d.unit.split(' ')[0]}
                                </strong>
                              </span>
                            </div>
                            <input
                              type="range"
                              min={d.min}
                              max={d.max}
                              step={d.kind === 'hvac' ? 0.5 : 1}
                              value={d.floorVal}
                              onChange={(e) => onUpdateSlider(idx, Number(e.target.value))}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: MADIOT CYBER GUARD */}
              {activeTab === 'security' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-ink">MadIoT Cyber Guard</h4>
                    <p className="text-xs text-slateText mt-0.5">
                      Live feeder blast-radius cap &amp; packet verification audit stream.
                    </p>
                  </div>

                  <div className="rounded-xl bg-canvas border border-hairline p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="text-xs font-bold text-ink">Feeder Blast-Radius Cap</div>
                        <div className="text-[11px] text-slateText">
                          Max concurrent load switch allowed on BLR-KOR-11kV
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-base font-bold text-ink tabular">{blastPct.toFixed(1)}%</div>
                        <div className="text-[10px] font-semibold text-crimsonShield">25.0% CEILING</div>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          blastPct >= 24 ? 'bg-crimsonShield' : 'bg-emeraldFlex'
                        }`}
                        style={{ width: `${Math.min(100, (blastPct / 25) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slateText">
                        Packet Verification Log
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectScenario('attack')}
                        className="cursor-pointer text-xs font-semibold text-crimsonShield hover:underline"
                      >
                        + Inject demo_attack.py
                      </button>
                    </div>
                    <div className="space-y-2 max-h-[310px] overflow-y-auto pr-1">
                      {securityEvents.map((ev) => {
                        const style =
                          ev.tone === 'ok'
                            ? { box: 'bg-canvas border-hairline', badge: 'bg-emerald-50 text-emeraldFlex border-emerald-200' }
                            : ev.tone === 'warn'
                              ? { box: 'bg-amber-50/40 border-amber-200', badge: 'bg-amber-50 text-amberSolar border-amber-200' }
                              : { box: 'bg-red-50/60 border-red-200', badge: 'bg-red-100 text-crimsonShield border-red-200' };

                        return (
                          <div key={ev.id} className={`rounded-xl border p-3 ${style.box}`}>
                            <div className="flex items-center justify-between mb-1">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${style.badge}`}>
                                {ev.tag}
                              </span>
                              <span className="text-[10px] font-mono text-slateText tabular">{ev.time}</span>
                            </div>
                            <p className="text-xs text-ink leading-relaxed">{ev.message}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SMART CONTRACT LEDGER */}
              {activeTab === 'proofs' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-ink">VoltProofRegistry &amp; FlexCredit</h4>
                      <p className="text-xs text-slateText mt-0.5">
                        Privacy-preserving SHA-256 hashes &amp; auto-minted VFC.
                      </p>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-[10px] text-slateText">TOTAL MINTED</div>
                      <div className="text-sm font-bold text-emeraldFlex tabular">
                        {creditsVfc.toLocaleString('en-US', { minimumFractionDigits: 1 })} VFC
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-hairline overflow-hidden">
                    <div className="overflow-x-auto max-h-[380px]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-canvas border-b border-hairline font-mono text-[11px] text-slateText">
                            <th className="py-2.5 px-3 font-semibold">Asset &amp; Block</th>
                            <th className="py-2.5 px-3 font-semibold">SHA-256 Hash</th>
                            <th className="py-2.5 px-3 font-semibold text-right">Minted</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                          {proofs.map((p, idx) => (
                            <tr key={`${p.block}-${idx}`} className="hover:bg-canvas/60 transition-colors">
                              <td className="py-3 px-3">
                                <div className="font-semibold text-ink">{p.asset}</div>
                                <div className="font-mono text-[10px] text-slateText">
                                  Block #{p.block.toLocaleString()} &middot; Δ {p.deltaKwh}
                                </div>
                              </td>
                              <td className="py-3 px-3 font-mono text-[11px] text-slateText">{p.hash}</td>
                              <td className="py-3 px-3 text-right font-mono">
                                <div className="font-bold text-emeraldFlex tabular">{p.vfc}</div>
                                <div className="text-[10px] text-slateText tabular">{p.inr}</div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
