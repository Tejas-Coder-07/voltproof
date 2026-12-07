import type { ActivityEvent, Device, DeviceCategory, GridPoint, ProofRecord } from '../types';

const FEEDERS = ['FDR-NORTH-01', 'FDR-SOUTH-02', 'FDR-WEST-03', 'FDR-IND-04'];

function makeDevice(index: number, category: DeviceCategory): Device {
  const prefix = category === 'EV Charger' ? 'EV' : category === 'Air Conditioner' ? 'AC' : 'INV';
  const id = `DEV-${prefix}-${String(index).padStart(3, '0')}`;
  const feeder = FEEDERS[index % FEEDERS.length];

  const basePower =
    category === 'EV Charger'
      ? 7.2 + (index % 4) * 2.2
      : category === 'Air Conditioner'
        ? 3.4 + (index % 5) * 0.8
        : 5.0 + (index % 3) * 1.5;

  const flexCap = Math.round(basePower * 0.65 * 10) / 10;

  let status: Device['status'] = 'normal';
  let currentPower = Math.round(basePower * 10) / 10;
  let targetReduction = 0;
  let action = 'Monitoring telemetry';
  let trustStatus: Device['trustStatus'] = 'verified';

  if (index % 7 === 0) {
    status = 'flex_active';
    targetReduction = Math.round(flexCap * 0.8 * 10) / 10;
    currentPower = Math.max(0.4, Math.round((basePower - targetReduction) * 10) / 10);
    action = `Shedding ${targetReduction} kW (EVT-2026-0412)`;
  } else if (index === 19) {
    status = 'offline';
    currentPower = 0;
    action = 'Heartbeat timeout';
  }

  return {
    id,
    name: `${category} #${index}`,
    category,
    feeder,
    currentPowerKw: currentPower,
    baselinePowerKw: Math.round(basePower * 10) / 10,
    flexibleCapacityKw: flexCap,
    targetReductionKw: targetReduction,
    status,
    currentAction: action,
    trustStatus,
    lastSeen: '14:25:00',
  };
}

export const INITIAL_DEVICES: Device[] = [
  ...Array.from({ length: 14 }, (_, i) => makeDevice(i + 1, 'EV Charger')),
  ...Array.from({ length: 14 }, (_, i) => makeDevice(i + 15, 'Air Conditioner')),
  ...Array.from({ length: 12 }, (_, i) => makeDevice(i + 29, 'Inverter')),
];

export const INITIAL_GRID_SERIES: GridPoint[] = [
  { time: '14:00', demandKw: 410, solarKw: 215, windKw: 95, renewableKw: 310, gapKw: 100, predictedGapKw: 105 },
  { time: '14:05', demandKw: 418, solarKw: 210, windKw: 92, renewableKw: 302, gapKw: 116, predictedGapKw: 112 },
  { time: '14:10', demandKw: 425, solarKw: 198, windKw: 88, renewableKw: 286, gapKw: 139, predictedGapKw: 134 },
  { time: '14:15', demandKw: 432, solarKw: 175, windKw: 84, renewableKw: 259, gapKw: 173, predictedGapKw: 168 },
  { time: '14:20', demandKw: 440, solarKw: 162, windKw: 80, renewableKw: 242, gapKw: 198, predictedGapKw: 192 },
  { time: '14:25', demandKw: 436, solarKw: 168, windKw: 83, renewableKw: 251, gapKw: 185, predictedGapKw: 188 },
];

export const INITIAL_ACTIVITIES: ActivityEvent[] = [
  {
    id: 'act-init-1',
    timestamp: '14:25:00',
    type: 'credits',
    title: 'Proof PRF-9041 Confirmed On-Chain',
    detail: '+18 Flex Credits settled for EVT-2026-0411 (tx: 0x8f3a91c2...)',
    severity: 'success',
  },
  {
    id: 'act-init-2',
    timestamp: '14:22:15',
    type: 'dispatch',
    title: 'Dispatch Plan EVT-2026-0412 Created',
    detail: 'Optimizer dispatched 5 flexible devices to cover 185 kW grid gap.',
    severity: 'info',
  },
  {
    id: 'act-init-3',
    timestamp: '14:20:00',
    type: 'forecast',
    title: 'ML Forecast: Renewable Dip',
    detail: 'Cloud cover & wind drop predicted +42 kW gap over next 30 mins.',
    severity: 'warning',
  },
  {
    id: 'act-init-4',
    timestamp: '14:15:30',
    type: 'reading',
    title: 'Signed Telemetry Batch Verified',
    detail: '39/40 edge agents passed Ed25519 signature verification.',
    severity: 'info',
  },
];

export const INITIAL_PROOFS: ProofRecord[] = [
  {
    proofId: 'PRF-9041',
    eventId: 'EVT-2026-0411',
    deviceId: 'DEV-EV-007',
    deviceHash: '0x7a9c4e12b801...',
    baselineKwh: 22.4,
    actualKwh: 14.2,
    flexDeliveredKwh: 8.2,
    proofHash: '0x4b91e8d20c3f7a11...',
    txHash: '0x8f3a91c2d4e5f60718293a4b5c6d7e8f90123456',
    creditsEarned: 18,
    status: 'verified',
    timestamp: '14:25:00',
  },
  {
    proofId: 'PRF-9040',
    eventId: 'EVT-2026-0411',
    deviceId: 'DEV-AC-014',
    deviceHash: '0x3d1f8a90c214...',
    baselineKwh: 12.8,
    actualKwh: 7.9,
    flexDeliveredKwh: 4.9,
    proofHash: '0x9c20d7f11a8b4e33...',
    txHash: '0x1a2b3c4d5e6f708192a3b4c5d6e7f80910213243',
    creditsEarned: 11,
    status: 'verified',
    timestamp: '14:21:40',
  },
  {
    proofId: 'PRF-9039',
    eventId: 'EVT-2026-0412',
    deviceId: 'DEV-INV-035',
    deviceHash: '0x9e4b2c71f088...',
    baselineKwh: 16.0,
    actualKwh: 10.5,
    flexDeliveredKwh: 5.5,
    proofHash: '0x2f7e6d5c4b3a2918...',
    txHash: 'Pending Hardhat confirmation',
    creditsEarned: 12,
    status: 'pending',
    timestamp: '14:24:50',
  },
  {
    proofId: 'PRF-9038',
    eventId: 'EVT-2026-0410',
    deviceId: 'DEV-EV-003',
    deviceHash: '0x5c8a1d39e772...',
    baselineKwh: 19.5,
    actualKwh: 19.3,
    flexDeliveredKwh: 0.2,
    proofHash: '0x0000000000000000...',
    txHash: 'Rejected (cross-check failed)',
    creditsEarned: 0,
    status: 'rejected',
    timestamp: '14:12:10',
  },
];
