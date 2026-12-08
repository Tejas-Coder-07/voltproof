<<<<<<< HEAD
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArchitectureSection } from './components/ArchitectureSection';
import { ComparisonSection } from './components/ComparisonSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { RoadmapFooter } from './components/RoadmapFooter';
import { SandboxSection } from './components/SandboxSection';
import { SecuritySection } from './components/SecuritySection';
import {
  createInitialTelemetry,
  FleetDevice,
  INITIAL_DEVICES,
  INITIAL_PROOFS,
  InspectorTab,
  ProofRecord,
  ScenarioMode,
  SecurityEvent,
  SecurityTone,
  TelemetryPoint,
} from './data/voltproofData';

function evaluateDevices(devices: FleetDevice[], scenario: ScenarioMode) {
  let totalShaved = 0;
  const updated = devices.map((dev) => {
    const eligible = dev.kind === 'hvac' ? dev.currentVal < dev.floorVal : dev.currentVal > dev.floorVal;
    if (eligible) {
      const shed = +(dev.baselineKw * 0.65).toFixed(1);
      if (scenario === 'cloud') {
        totalShaved += shed;
        return { ...dev, eligible, liveKw: +(dev.baselineKw - shed).toFixed(1) };
      }
      return { ...dev, eligible, liveKw: dev.baselineKw };
    }
    return { ...dev, eligible, liveKw: dev.baselineKw };
  });
  return { updated, totalShaved: +totalShaved.toFixed(1) };
}
=======
import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { useLiveStore } from './store/liveStore';
import { useWebSocket } from './ws/useWebSocket';
import { LiveGrid } from './pages/LiveGrid';
import { Devices } from './pages/Devices';
import { Scenarios } from './pages/Scenarios';
import { Proofs } from './pages/Proofs';
import { SettlementLedger } from './pages/SettlementLedger';
import { SystemStatus } from './pages/SystemStatus';
>>>>>>> 44c63ef4cbd4c0cc9595ff009806e6b8b77a77db

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/v1';

function DemoOverlay() {
  const [starting, setStarting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const connectionStatus = useLiveStore((s) => s.connectionStatus);

  if (connectionStatus === 'connected') return null;

  const startDemo = async () => {
    setStarting(true);
    setMessage('Waiting for the backend to become ready…');
    try {
      let backendReady = false;
      for (let attempt = 0; attempt < 30; attempt += 1) {
        try {
          const response = await fetch(`${API_URL}/health/live`);
          if (response.ok) {
            backendReady = true;
            break;
          }
        } catch {
          // The launcher may still be starting the backend.
        }
        await new Promise((resolve) => window.setTimeout(resolve, 1000));
      }
      if (!backendReady) {
        throw new Error('Backend is still unavailable. Start the stack with demo.ps1 and try again.');
      }

      const response = await fetch(`${API_URL}/simulator/start`, { method: 'POST' });
      if (!response.ok) {
        throw new Error(`Simulator start failed (HTTP ${response.status}): ${await response.text()}`);
      }
      setMessage('Simulator started. The Cloud Pass will run automatically as telemetry arrives.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to start the demo.');
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B13]/95 p-6 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-[#243247] bg-[#111B2B] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#38BDF8]/15 text-[#38BDF8]">
          <span className="text-2xl font-bold">VP</span>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#38BDF8]">
          VoltProof live demo
        </p>
        <h1 className="mt-3 text-3xl font-bold text-[#F1F5F9]">Start the Cloud Pass</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#94A3B8]">
          The backend is not connected. Start the simulator from here; incoming telemetry will
          drive forecasting, dispatch, proof generation, and settlement.
        </p>
        <button
          type="button"
          onClick={() => void startDemo()}
          disabled={starting}
          className="mt-7 w-full rounded-xl bg-[#0EA5E9] px-6 py-4 text-base font-bold tracking-wide text-white transition-colors hover:bg-[#0284C7] disabled:cursor-wait disabled:opacity-60"
        >
          {starting ? 'STARTING DEMO…' : 'START DEMO'}
        </button>
        {message && (
          <p role="status" className="mt-4 text-sm text-[#CBD5E1]">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export function App() {
  const [scenario, setScenario] = useState<ScenarioMode>('normal');
  const [selectedStage, setSelectedStage] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<InspectorTab>('devices');

  const [frequency, setFrequency] = useState<number>(50.0);
  const [solarKw, setSolarKw] = useState<number>(58.0);
  const [windKw, setWindKw] = useState<number>(30.0);
  const [baselineKw] = useState<number>(84.0);
  const [shavedKw, setShavedKw] = useState<number>(0.0);
  const [dieselSavedL, setDieselSavedL] = useState<number>(41.4);
  const [creditsVfc, setCreditsVfc] = useState<number>(1428.0);
  const [blastPct, setBlastPct] = useState<number>(11.2);
  const [blockNumber, setBlockNumber] = useState<number>(4812904);

  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>(createInitialTelemetry);
  const [devices, setDevices] = useState<FleetDevice[]>(() => evaluateDevices(INITIAL_DEVICES, 'normal').updated);
  const [proofs, setProofs] = useState<ProofRecord[]>(INITIAL_PROOFS);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>(() => {
    const now = new Date().toTimeString().split(' ')[0];
    return [
      {
        id: 'boot-2',
        tag: 'LEDGER',
        message: 'Connected to local Hardhat RPC · VoltProofRegistry ready.',
        tone: 'ok',
        time: now,
      },
      {
        id: 'boot-1',
        tag: 'BOOT',
        message: 'SignEdge hardware keys verified across 4 feeder endpoints.',
        tone: 'ok',
        time: now,
      },
    ];
  });

  const [pipelineStep, setPipelineStep] = useState<number>(0);
  const [pipelineSubLabels, setPipelineSubLabels] = useState<Record<number, string>>({
    1: '84.0 kW',
    2: 'Awaiting',
    3: 'ECDSA Ready',
    4: 'Private Usage',
    5: 'Auto-Credits',
  });

  const scenarioRef = useRef<ScenarioMode>(scenario);
  scenarioRef.current = scenario;

  const timersRef = useRef<number[]>([]);
  const clearScenarioTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const addSecurityEvent = useCallback((tag: string, message: string, tone: SecurityTone = 'ok') => {
    const time = new Date().toTimeString().split(' ')[0];
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setSecurityEvents((prev) => [{ id, tag, message, tone, time }, ...prev].slice(0, 15));
  }, []);

  const handleUpdateSlider = useCallback(
    (index: number, value: number) => {
      setDevices((prev) => {
        const next = prev.map((d, i) => (i === index ? { ...d, floorVal: value } : d));
        const { updated, totalShaved } = evaluateDevices(next, scenarioRef.current);
        setShavedKw(totalShaved);
        return updated;
      });
    },
    []
  );

  const handleSelectScenario = useCallback(
    (mode: ScenarioMode) => {
      clearScenarioTimers();
      setScenario(mode);
      scenarioRef.current = mode;

      if (mode === 'cloud') {
        setSolarKw(35.8);
        setWindKw(30.0);
        setFrequency(49.96);
        setBlastPct(18.4);

        let currentShaved = 0;
        setDevices((prev) => {
          const { updated, totalShaved } = evaluateDevices(prev, 'cloud');
          currentShaved = totalShaved;
          setShavedKw(totalShaved);
          return updated;
        });

        setPipelineStep(1);
        setPipelineSubLabels({
          1: 'Gap -18.2 kW',
          2: 'Queued',
          3: 'Queued',
          4: 'Queued',
          5: 'Queued',
        });
        addSecurityEvent('FORECAST-ML', 'LightGBM flagged -38% solar dip on BLR-KOR-11kV.', 'warn');

        const t1 = window.setTimeout(() => {
          if (scenarioRef.current !== 'cloud') return;
          setPipelineStep(2);
          setPipelineSubLabels((prev) => ({ ...prev, 2: 'Signed Nonce' }));
          addSecurityEvent(
            'DISPATCH-FAIR',
            'Dispatched signed commands; Ather Charger skipped to honor 80% owner SoC floor.',
            'ok'
          );
        }, 650);

        const t2 = window.setTimeout(() => {
          if (scenarioRef.current !== 'cloud') return;
          setPipelineStep(3);
          setPipelineSubLabels((prev) => ({ ...prev, 3: `-${currentShaved.toFixed(1)} kW` }));
          addSecurityEvent(
            'SIGN-EDGE',
            `ECDSA P-256 signatures verified for ${currentShaved.toFixed(1)} kW load curtailment.`,
            'ok'
          );
        }, 1300);

        const t3 = window.setTimeout(() => {
          if (scenarioRef.current !== 'cloud') return;
          const randHash =
            '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 10);
          const kwh = +(currentShaved * 0.25).toFixed(2);
          const vfc = +(kwh * 10).toFixed(1);
          const inr = +(kwh * 8).toFixed(2);

          setDieselSavedL((d) => +(d + kwh * 0.29).toFixed(1));
          setCreditsVfc((c) => +(c + vfc).toFixed(1));
          setFrequency(49.99);

          setBlockNumber((b) => {
            const nextBlock = b + 1;
            setPipelineStep(4);
            setPipelineSubLabels((prev) => ({ ...prev, 4: `Block #${nextBlock}` }));
            setProofs((prev) => [
              {
                block: nextBlock,
                asset: 'BLR-KOR-11kV Pool',
                deltaKwh: `${kwh.toFixed(2)} kWh`,
                hash: randHash,
                vfc: `+${vfc.toFixed(1)} VFC`,
                inr: `₹${inr.toFixed(2)}`,
              },
              ...prev,
            ]);
            return nextBlock;
          });
        }, 1950);

        const t4 = window.setTimeout(() => {
          if (scenarioRef.current !== 'cloud') return;
          setPipelineStep(5);
          setPipelineSubLabels((prev) => ({ ...prev, 5: 'Credited!' }));
          addSecurityEvent('FLEX-CREDIT', 'Smart contract auto-minted FlexCredit rewards on VoltProofRegistry.', 'ok');
        }, 2550);

        timersRef.current = [t1, t2, t3, t4];
      } else if (mode === 'attack') {
        setActiveTab('security');
        setBlastPct(24.9);
        setFrequency(49.98);
        setDevices((prev) => {
          const { updated, totalShaved } = evaluateDevices(prev, 'attack');
          setShavedKw(totalShaved);
          return updated;
        });
        setPipelineStep(0);
        setPipelineSubLabels({
          1: '84.0 kW',
          2: 'BLOCKED',
          3: 'INVALID SIG',
          4: 'ABORTED',
          5: '0.0 VFC',
        });

        addSecurityEvent(
          'BLAST-CAP BLOCKED',
          'Botnet attempted 68% simultaneous charger switch on BLR-KOR-11kV. Hardware circuit breaker clamped switch at 25.0% ceiling.',
          'blocked'
        );
        addSecurityEvent(
          'SPOOF REJECTED',
          'Rogue node EV-99 submitted fake 92.4 kWh flex claim without valid ECDSA P-256 signature. Proof rejected.',
          'blocked'
        );
      } else {
        setSolarKw(58.0);
        setWindKw(30.0);
        setFrequency(50.0);
        setBlastPct(11.2);
        setDevices((prev) => {
          const { updated, totalShaved } = evaluateDevices(prev, 'normal');
          setShavedKw(totalShaved);
          return updated;
        });
        setPipelineStep(0);
        setPipelineSubLabels({
          1: '84.0 kW',
          2: 'Awaiting',
          3: 'ECDSA Ready',
          4: 'Private Usage',
          5: 'Auto-Credits',
        });
        addSecurityEvent('NOMINAL', 'Feeder BLR-KOR-11kV balanced at 50.00 Hz. All 4 hardware keys verified.', 'ok');
      }
    },
    [addSecurityEvent]
  );

  // Live 1.2s telemetry stream
  useEffect(() => {
    const interval = window.setInterval(() => {
      const supplyJitter = (Math.random() - 0.5) * 1.4;
      const loadJitter = (Math.random() - 0.5) * 1.0;

      const supply = +(solarKw + windKw + supplyJitter).toFixed(1);
      const baseline = +(baselineKw + loadJitter).toFixed(1);
      const actual = +(baseline - shavedKw).toFixed(1);

      setTelemetry((prev) => [...prev.slice(-27), { supply, baseline, actual }]);

      if (scenarioRef.current === 'normal') {
        setFrequency(+(50.0 + (Math.random() - 0.5) * 0.02).toFixed(2));
      }
    }, 1200);

    return () => window.clearInterval(interval);
  }, [solarKw, windKw, baselineKw, shavedKw]);

  useEffect(() => () => clearScenarioTimers(), []);

  return (
<<<<<<< HEAD
    <div className="min-h-screen bg-white text-ink">
      <Navbar />
      <HeroSection frequency={frequency} />
      <ComparisonSection />
      <SandboxSection
        scenario={scenario}
        onSelectScenario={handleSelectScenario}
        frequency={frequency}
        solarKw={solarKw}
        windKw={windKw}
        shavedKw={shavedKw}
        dieselSavedL={dieselSavedL}
        blastPct={blastPct}
        telemetry={telemetry}
        pipelineStep={pipelineStep}
        pipelineSubLabels={pipelineSubLabels}
        activeTab={activeTab}
        onSwitchTab={setActiveTab}
        devices={devices}
        onUpdateSlider={handleUpdateSlider}
        securityEvents={securityEvents}
        proofs={proofs}
        creditsVfc={creditsVfc}
      />
      <ArchitectureSection
        selectedStage={selectedStage}
        onSelectStage={setSelectedStage}
        scenario={scenario}
      />
      <SecuritySection />
      <RoadmapFooter />
=======
    <div className={`${theme} min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex transition-colors duration-200`}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 bg-[var(--bg-main)]">
        <Topbar />
        <main className="flex-1 p-6 overflow-y-auto">
          {activePage === 'live-grid' && <LiveGrid />}
          {activePage === 'devices' && <Devices />}
          {activePage === 'scenarios' && <Scenarios />}
          {activePage === 'proofs' && <Proofs />}
          {activePage === 'ledger' && <SettlementLedger />}
          {activePage === 'system' && <SystemStatus />}
        </main>
      </div>
      <DemoOverlay />
>>>>>>> 44c63ef4cbd4c0cc9595ff009806e6b8b77a77db
    </div>
  );
}

export default App;
