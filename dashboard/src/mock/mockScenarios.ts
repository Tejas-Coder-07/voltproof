import { useLiveStore } from '../store/liveStore';
import type { AttackScenarioType } from '../types';

export function triggerMockScenario(scenario: AttackScenarioType): void {
  const store = useLiveStore.getState();

  if (scenario === 'fake_flex') {
    store.handleAttackBlocked(
      {
        scenario: 'fake_flex',
        reason: 'cross_check_failed: reported 8.5 kW flex, feeder meter measured 0.3 kW',
        device_id: 'DEV-EV-004',
        affected_devices: ['DEV-EV-004'],
        details: {
          reportedFlexKw: 8.5,
          actualFlexKw: 0.3,
          anomalyScore: 0.97,
          actionTaken: 'Proof rejected & device quarantined',
        },
      },
      true
    );
  } else if (scenario === 'botnet_burst') {
    store.handleAttackBlocked(
      {
        scenario: 'botnet_burst',
        reason: 'blast_radius_protection: 12 simultaneous switch requests on FDR-NORTH-01',
        affected_devices: ['DEV-AC-016', 'DEV-AC-020', 'DEV-EV-008'],
        details: {
          feeder: 'FDR-NORTH-01',
          feederLoadPct: '94%',
          requestsPerSec: 48,
          commandsBlocked: 9,
        },
      },
      true
    );
  } else if (scenario === 'replay_attack') {
    store.handleAttackBlocked(
      {
        scenario: 'replay_attack',
        reason: 'nonce_reused: signature valid but nonce 0x9f2a already consumed at 14:10:05',
        device_id: 'DEV-INV-031',
        affected_devices: ['DEV-INV-031'],
        details: {
          nonce: '0x9f2a881c',
          signatureStatus: 'Valid Ed25519 (Stale)',
          replayAgeSec: 895,
          actionTaken: 'Message dropped & logged',
        },
      },
      true
    );
  }
}
