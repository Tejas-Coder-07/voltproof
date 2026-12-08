import { create } from 'zustand';
import type {
  ActivityEvent,
  ConnectionMode,
  ConnectionStatus,
  Device,
  GridPoint,
  PageId,
  ProofRecord,
  SecurityAlert,
  WSAttackBlockedPayload,
  WSPlanCreatedPayload,
  WSProofConfirmedPayload,
  WSTickPayload,
} from '../types';
import {
  INITIAL_ACTIVITIES,
  INITIAL_DEVICES,
  INITIAL_GRID_SERIES,
  INITIAL_PROOFS,
} from '../mock/mockData';

interface LiveState {
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  activePage: PageId;
  setActivePage: (page: PageId) => void;

  mode: ConnectionMode;
  setMode: (mode: ConnectionMode) => void;
  connectionStatus: ConnectionStatus;
  setConnectionStatus: (status: ConnectionStatus) => void;
  lastError: string | null;
  setLastError: (err: string | null) => void;

  simTime: string;
  demandKw: number;
  solarKw: number;
  windKw: number;
  renewableKw: number;
  currentGapKw: number;
  flexibleCapacityKw: number;
  creditsEarned: number;
  activeEventId: string | null;
  dispatchStatus: 'Idle' | 'Forecasting' | 'Dispatching' | 'Settling';

  gridSeries: GridPoint[];
  devices: Device[];
  activities: ActivityEvent[];
  securityAlerts: SecurityAlert[];
  proofs: ProofRecord[];

  handleTick: (payload: WSTickPayload) => void;
  handlePlanCreated: (payload: WSPlanCreatedPayload) => void;
  handleAttackBlocked: (payload: WSAttackBlockedPayload, isMock?: boolean) => void;
  handleProofConfirmed: (payload: WSProofConfirmedPayload) => void;
  addActivity: (event: Omit<ActivityEvent, 'id'>) => void;
  clearAlerts: () => void;
}

const initialLastPoint = INITIAL_GRID_SERIES[INITIAL_GRID_SERIES.length - 1];
const initialFlexCapacity = INITIAL_DEVICES.reduce(
  (sum, d) => (d.status !== 'offline' && d.status !== 'quarantined' ? sum + d.flexibleCapacityKw : sum),
  0
);
const initialCredits = INITIAL_PROOFS.reduce(
  (sum, p) => (p.status === 'verified' ? sum + p.creditsEarned : sum),
  0
);

export const useLiveStore = create<LiveState>((set) => ({
  theme: (typeof window !== 'undefined' && localStorage.getItem('vp_theme') === 'light' ? 'light' : 'dark'),
  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') localStorage.setItem('vp_theme', next);
      return { theme: next };
    }),

  activePage: 'live-grid',
  setActivePage: (page) => set({ activePage: page }),

  mode: (import.meta.env.VITE_DEMO_MODE === 'false' ? 'LIVE' : 'DEMO') as ConnectionMode,
  setMode: (mode) => set({ mode }),
  connectionStatus: import.meta.env.VITE_DEMO_MODE === 'false' ? 'connecting' : 'demo',
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  lastError: null,
  setLastError: (lastError) => set({ lastError }),

  simTime: initialLastPoint.time,
  demandKw: initialLastPoint.demandKw,
  solarKw: initialLastPoint.solarKw,
  windKw: initialLastPoint.windKw,
  renewableKw: initialLastPoint.renewableKw,
  currentGapKw: initialLastPoint.gapKw,
  flexibleCapacityKw: Math.round(initialFlexCapacity),
  creditsEarned: initialCredits,
  activeEventId: 'EVT-2026-0412',
  dispatchStatus: 'Dispatching',

  gridSeries: INITIAL_GRID_SERIES,
  devices: INITIAL_DEVICES,
  activities: INITIAL_ACTIVITIES,
  securityAlerts: [],
  proofs: INITIAL_PROOFS,

  handleTick: (payload) =>
    set((state) => {
      const demandKw = payload.demand_kw ?? state.demandKw;
      const solarKw = payload.solar_kw ?? state.solarKw;
      const windKw = payload.wind_kw ?? state.windKw;
      const renewableKw = Math.round((solarKw + windKw) * 10) / 10;
      const gapKw = payload.current_gap_kw;
      const predictedGapKw = Math.round((gapKw * 1.06 + (gapKw > 100 ? 12 : -5)) * 10) / 10;

      const nextPoint: GridPoint = {
        time: payload.sim_time,
        demandKw,
        solarKw,
        windKw,
        renewableKw,
        gapKw,
        predictedGapKw,
      };

      const nextSeries = [...state.gridSeries.slice(-23), nextPoint];
      const flexCap = state.devices.reduce(
        (sum, d) =>
          d.status !== 'offline' && d.status !== 'quarantined' ? sum + d.flexibleCapacityKw : sum,
        0
      );

      return {
        simTime: payload.sim_time,
        demandKw,
        solarKw,
        windKw,
        renewableKw,
        currentGapKw: gapKw,
        flexibleCapacityKw: Math.round(flexCap),
        gridSeries: nextSeries,
      };
    }),

  handlePlanCreated: (payload) =>
    set((state) => {
      const itemMap = new Map(payload.items.map((item) => [item.device_id, item]));
      const updatedDevices = state.devices.map((device) => {
        const plan = itemMap.get(device.id);
        if (!plan || device.status === 'quarantined' || device.status === 'offline') {
          return device;
        }
        const newPower = Math.max(0, Math.round((device.baselinePowerKw - plan.reduction_kw) * 10) / 10);
        return {
          ...device,
          status: 'flex_active' as const,
          targetReductionKw: plan.reduction_kw,
          currentPowerKw: newPower,
          currentAction: plan.action ?? `Shedding ${plan.reduction_kw} kW`,
          lastSeen: state.simTime,
        };
      });

      const newActivity: ActivityEvent = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: state.simTime,
        type: 'dispatch',
        title: `Dispatch Plan ${payload.event_id} Created`,
        detail: `Optimizer dispatched ${payload.items.length} flexible devices to cover grid gap.`,
        severity: 'info',
      };

      return {
        activeEventId: payload.event_id,
        dispatchStatus: 'Dispatching',
        devices: updatedDevices,
        activities: [newActivity, ...state.activities].slice(0, 30),
      };
    }),

  handleAttackBlocked: (payload, isMock = false) =>
    set((state) => {
      const affected = payload.affected_devices ?? (payload.device_id ? [payload.device_id] : ['DEV-EV-007']);
      const scenarioTitles: Record<string, string> = {
        fake_flex: 'Fake Flex Telemetry Blocked',
        botnet_burst: 'Botnet Burst Rate-Limited',
        replay_attack: 'Signed Message Replay Rejected',
      };

      const alert: SecurityAlert = {
        id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: state.simTime,
        scenario: payload.scenario,
        title: scenarioTitles[payload.scenario] ?? 'Security Anomaly Blocked',
        reason: payload.reason,
        affectedDevices: affected,
        details: payload.details ?? {},
        blocked: true,
        isMock,
      };

      const updatedDevices = state.devices.map((d) => {
        if (affected.includes(d.id)) {
          return {
            ...d,
            status: 'quarantined' as const,
            trustStatus: 'revoked' as const,
            currentAction: `Quarantined: ${payload.reason}`,
            targetReductionKw: 0,
          };
        }
        return d;
      });

      const newActivity: ActivityEvent = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: state.simTime,
        type: 'security',
        title: alert.title,
        detail: `${affected.join(', ')} — ${payload.reason}`,
        severity: 'critical',
      };

      return {
        securityAlerts: [alert, ...state.securityAlerts].slice(0, 20),
        devices: updatedDevices,
        activities: [newActivity, ...state.activities].slice(0, 30),
      };
    }),

  handleProofConfirmed: (payload) =>
    set((state) => {
      const exists = state.proofs.some((p) => p.proofId === payload.proof_id);
      const newProof: ProofRecord = {
        proofId: payload.proof_id,
        eventId: payload.event_id ?? state.activeEventId ?? 'EVT-2026-0412',
        deviceId: payload.device_id ?? 'DEV-EV-002',
        deviceHash: `0x${payload.proof_id.replace(/[^a-fA-F0-9]/g, '').padEnd(12, 'a').slice(0, 12)}...`,
        baselineKwh: payload.baseline_kwh ?? 18.4,
        actualKwh: payload.actual_kwh ?? 12.1,
        flexDeliveredKwh: payload.flex_kwh ?? 6.3,
        proofHash: payload.proof_hash ?? `0x${Math.random().toString(16).slice(2, 18)}...`,
        txHash: payload.tx_hash,
        creditsEarned: payload.credits,
        status: 'verified',
        timestamp: state.simTime,
      };

      const updatedProofs = exists
        ? state.proofs.map((p) =>
            p.proofId === payload.proof_id
              ? { ...p, status: 'verified' as const, txHash: payload.tx_hash, creditsEarned: payload.credits }
              : p
          )
        : [newProof, ...state.proofs];

      const newActivity: ActivityEvent = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: state.simTime,
        type: 'credits',
        title: `Proof ${payload.proof_id} Confirmed On-Chain`,
        detail: `+${payload.credits} Flex Credits settled (tx: ${payload.tx_hash.slice(0, 14)}...)`,
        severity: 'success',
      };

      return {
        proofs: updatedProofs,
        creditsEarned: state.creditsEarned + payload.credits,
        activities: [newActivity, ...state.activities].slice(0, 30),
      };
    }),

  addActivity: (event) =>
    set((state) => ({
      activities: [
        { ...event, id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
        ...state.activities,
      ].slice(0, 30),
    })),

  clearAlerts: () => set({ securityAlerts: [] }),
}));
