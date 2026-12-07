import { useLiveStore } from '../store/liveStore';

let tickCounter = 0;

export function startMockWebSocket(): () => void {
  const store = useLiveStore.getState();
  store.setConnectionStatus('demo');
  store.setLastError(null);

  const interval = window.setInterval(() => {
    const state = useLiveStore.getState();
    if (state.mode !== 'DEMO') return;

    tickCounter += 1;
    const now = new Date();
    const simTime = now.toTimeString().slice(0, 8);

    // Realistic smooth solar/wind/demand curve
    const wave = Math.sin(tickCounter * 0.45);
    const solarKw = Math.max(85, Math.round((165 + wave * 28 + (tickCounter % 3) * 2) * 10) / 10);
    const windKw = Math.max(45, Math.round((82 + Math.cos(tickCounter * 0.3) * 14) * 10) / 10);
    const demandKw = Math.round((430 + Math.sin(tickCounter * 0.25) * 18) * 10) / 10;
    const currentGapKw = Math.max(0, Math.round((demandKw - (solarKw + windKw)) * 10) / 10);

    state.handleTick({
      sim_time: simTime,
      current_gap_kw: currentGapKw,
      demand_kw: demandKw,
      solar_kw: solarKw,
      wind_kw: windKw,
    });

    // Periodically simulate a proof confirmation in demo mode
    if (tickCounter % 5 === 0) {
      const proofNum = 9042 + Math.floor(tickCounter / 5);
      const credits = 12 + (tickCounter % 9);
      state.handleProofConfirmed({
        proof_id: `PRF-${proofNum}`,
        tx_hash: `0x${Math.random().toString(16).slice(2, 18)}${Math.random().toString(16).slice(2, 18)}`,
        credits,
        event_id: state.activeEventId ?? 'EVT-2026-0412',
        device_id: `DEV-EV-00${(tickCounter % 9) + 1}`,
        baseline_kwh: 18.5,
        actual_kwh: 12.2,
        flex_kwh: 6.3,
      });
    }
  }, 4000);

  return () => {
    window.clearInterval(interval);
  };
}
