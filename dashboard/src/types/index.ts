export type PageId = 'live-grid' | 'devices' | 'scenarios' | 'proofs' | 'system';

export type ConnectionMode = 'DEMO' | 'LIVE';
export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'demo';

export type DeviceCategory = 'EV Charger' | 'Air Conditioner' | 'Inverter';
export type DeviceStatus = 'normal' | 'flex_active' | 'quarantined' | 'offline';
export type TrustStatus = 'verified' | 'flagged' | 'revoked';

export interface Device {
  id: string;
  name: string;
  category: DeviceCategory;
  feeder: string;
  currentPowerKw: number;
  baselinePowerKw: number;
  flexibleCapacityKw: number;
  targetReductionKw: number;
  status: DeviceStatus;
  currentAction: string;
  trustStatus: TrustStatus;
  lastSeen: string;
}

export interface GridPoint {
  time: string;
  demandKw: number;
  solarKw: number;
  windKw: number;
  renewableKw: number;
  gapKw: number;
  predictedGapKw: number;
  isForecast?: boolean;
}

export type ActivityType =
  | 'reading'
  | 'dip'
  | 'forecast'
  | 'dispatch'
  | 'command'
  | 'proof'
  | 'credits'
  | 'security';

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: ActivityType;
  title: string;
  detail: string;
  severity: 'info' | 'success' | 'warning' | 'critical';
}

export type AttackScenarioType = 'fake_flex' | 'botnet_burst' | 'replay_attack';

export interface SecurityAlert {
  id: string;
  timestamp: string;
  scenario: AttackScenarioType;
  title: string;
  reason: string;
  affectedDevices: string[];
  details: Record<string, string | number>;
  blocked: boolean;
  isMock: boolean;
}

export type ProofStatus = 'verified' | 'pending' | 'rejected';

export interface ProofRecord {
  proofId: string;
  eventId: string;
  deviceId: string;
  deviceHash: string;
  baselineKwh: number;
  actualKwh: number;
  flexDeliveredKwh: number;
  proofHash: string;
  txHash: string;
  creditsEarned: number;
  status: ProofStatus;
  timestamp: string;
  explorerUrl?: string;
}

export interface WSEnvelope<T = unknown> {
  type: 'tick' | 'plan_created' | 'attack_blocked' | 'proof_confirmed' | string;
  payload: T;
}

export interface WSTickPayload {
  sim_time: string;
  current_gap_kw: number;
  demand_kw?: number;
  solar_kw?: number;
  wind_kw?: number;
}

export interface WSPlanItem {
  device_id: string;
  reduction_kw: number;
  action?: string;
}

export interface WSPlanCreatedPayload {
  event_id: string;
  items: WSPlanItem[];
}

export interface WSAttackBlockedPayload {
  scenario: AttackScenarioType;
  reason: string;
  device_id?: string;
  affected_devices?: string[];
  details?: Record<string, string | number>;
}

export interface WSProofConfirmedPayload {
  proof_id: string;
  tx_hash: string;
  credits: number;
  event_id?: string;
  device_id?: string;
  baseline_kwh?: number;
  actual_kwh?: number;
  flex_kwh?: number;
  proof_hash?: string;
}
