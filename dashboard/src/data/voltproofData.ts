export type ScenarioMode = 'normal' | 'cloud' | 'attack';
export type InspectorTab = 'devices' | 'security' | 'proofs';
export type SecurityTone = 'ok' | 'warn' | 'blocked';

export interface TelemetryPoint {
  supply: number;
  baseline: number;
  actual: number;
}

export interface FleetDevice {
  id: string;
  name: string;
  subtitle: string;
  kind: 'ev' | 'charger' | 'inverter' | 'hvac';
  baselineKw: number;
  liveKw: number;
  currentVal: number;
  floorVal: number;
  min: number;
  max: number;
  unit: string;
  eligible?: boolean;
}

export interface ProofRecord {
  block: number;
  asset: string;
  deltaKwh: string;
  hash: string;
  vfc: string;
  inr: string;
}

export interface SecurityEvent {
  id: string;
  tag: string;
  message: string;
  tone: SecurityTone;
  time: string;
}

export interface ArchStageDetail {
  badge: string;
  badgeClass: string;
  files: string;
  title: string;
  desc: string;
  stack: string;
  proto: string;
  lat: string;
}

export const INITIAL_DEVICES: FleetDevice[] = [
  {
    id: 'EV-01',
    name: 'Tata Nexon EV',
    subtitle: '7.2 kW Wallbox · Indiranagar',
    kind: 'ev',
    baselineKw: 7.2,
    liveKw: 7.2,
    currentVal: 78,
    floorVal: 60,
    min: 20,
    max: 90,
    unit: '% SoC',
  },
  {
    id: 'EV-02',
    name: 'Ather Grid Charger',
    subtitle: '3.3 kW Fast Dock · Koramangala',
    kind: 'charger',
    baselineKw: 3.3,
    liveKw: 3.3,
    currentVal: 72,
    floorVal: 80,
    min: 20,
    max: 95,
    unit: '% SoC',
  },
  {
    id: 'INV-03',
    name: 'Rooftop Hybrid Inverter',
    subtitle: '10 kWh LFP Battery · HSR Layout',
    kind: 'inverter',
    baselineKw: 5.5,
    liveKw: 5.5,
    currentVal: 85,
    floorVal: 35,
    min: 20,
    max: 80,
    unit: '% Reserve',
  },
  {
    id: 'HVAC-04',
    name: 'HVAC Chiller',
    subtitle: '12.0 kW Smart Thermostat · Office Hub',
    kind: 'hvac',
    baselineKw: 12.0,
    liveKw: 12.0,
    currentVal: 21.5,
    floorVal: 24.0,
    min: 20,
    max: 27,
    unit: '°C Max',
  },
];

export const INITIAL_PROOFS: ProofRecord[] = [
  {
    block: 4812904,
    asset: 'Tata Nexon EV (EV-01)',
    deltaKwh: '3.40 kWh',
    hash: '0x9f82c41a...7e19b04d',
    vfc: '+34.0 VFC',
    inr: '₹27.20',
  },
  {
    block: 4812891,
    asset: 'Hybrid Inverter (INV-03)',
    deltaKwh: '4.80 kWh',
    hash: '0x6d14a883...9f02c51e',
    vfc: '+48.0 VFC',
    inr: '₹38.40',
  },
  {
    block: 4812875,
    asset: 'HVAC Chiller (HVAC-04)',
    deltaKwh: '2.15 kWh',
    hash: '0x3b71e902...4c88a12f',
    vfc: '+21.5 VFC',
    inr: '₹17.20',
  },
];

export const ARCH_STAGE_DETAILS: ArchStageDetail[] = [
  {
    badge: 'NODE 01 · SignEdge Agents',
    badgeClass: 'bg-blue-50 text-royalIndigo',
    files: 'simulator/sim/edge_agent.py · backend/app/trust/signing.py',
    title: 'Hardware-Rooted Cryptographic Metering at the Edge',
    desc: 'Each EV charger and solar inverter runs an ESP32/Pi edge agent that canonicalizes telemetry payloads and signs every 1-second reading using an ECDSA P-256 private key, preventing software spoofing at the source.',
    stack: 'Python + ESP32',
    proto: 'ECDSA P-256',
    lat: '14 ms',
  },
  {
    badge: 'NODE 02 · ForecastML & DispatchFair',
    badgeClass: 'bg-amber-50 text-amberSolar',
    files: 'backend/forecast/predict.py · backend/optimizer/solve.py',
    title: '15–60 Min Solar Dip Prediction & Owner-Safe Load Optimization',
    desc: 'LightGBM forecasts passing cloud ramps ahead of time. DispatchFair solves a constrained allocation that selects only assets whose battery SoC or thermal comfort remains strictly within owner-configured limits.',
    stack: 'FastAPI + LightGBM',
    proto: 'Fair LP Solver',
    lat: '22 ms',
  },
  {
    badge: 'NODE 03 · MadIoT Zero-Trust Guard',
    badgeClass: 'bg-red-50 text-crimsonShield',
    files: 'backend/security/blast_limiter.py · backend/app/security/anomaly.py',
    title: 'Feeder Blast-Radius Caps & Real-Time Anomaly Blocking',
    desc: 'Enforces nonce-stamped return commands, peer-feeder statistical anomaly scoring, and a hard 25% feeder blast-radius cap so botnets cannot mass-switch chargers to destabilize grid frequency.',
    stack: 'Python Security Guard',
    proto: '25% Blast Cap',
    lat: '8 ms',
  },
  {
    badge: 'NODE 04 · Proof-of-Flex Ledger',
    badgeClass: 'bg-emerald-50 text-emeraldFlex',
    files: 'contracts/VoltProofRegistry.sol · contracts/FlexCredit.sol',
    title: 'Privacy-Preserving SHA-256 Hashes & Instant Bill Credits',
    desc: 'Only the SHA-256 hash of (Baseline − Actual) is anchored on VoltProofRegistry.sol, keeping household usage private while FlexCredit.sol automatically mints redeemable utility bill credits.',
    stack: 'Solidity + Hardhat',
    proto: 'SHA-256 Proof',
    lat: '180 ms',
  },
];

export function createInitialTelemetry(): TelemetryPoint[] {
  const points: TelemetryPoint[] = [];
  for (let i = 0; i < 28; i += 1) {
    const supply = 88 + Math.sin(i * 0.3) * 2.5;
    const base = 84 + Math.cos(i * 0.25) * 1.8;
    points.push({ supply, baseline: base, actual: base });
  }
  return points;
}
