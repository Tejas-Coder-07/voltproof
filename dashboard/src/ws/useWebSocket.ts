import { useEffect } from 'react';
import { useLiveStore } from '../store/liveStore';
import { startMockWebSocket } from '../mock/mockWebSocket';
import type {
  WSAttackBlockedPayload,
  WSEnvelope,
  WSPlanCreatedPayload,
  WSProofConfirmedPayload,
  WSTickPayload,
} from '../types';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/v1/ws';

export function useWebSocket() {
  const mode = useLiveStore((s) => s.mode);

  useEffect(() => {
    if (mode === 'DEMO') {
      return startMockWebSocket();
    }

    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let unmounted = false;

    const connect = () => {
      if (unmounted) return;
      const store = useLiveStore.getState();
      store.setConnectionStatus('connecting');

      try {
        ws = new WebSocket(WS_URL);

        ws.onopen = () => {
          if (unmounted) return;
          useLiveStore.getState().setConnectionStatus('connected');
          useLiveStore.getState().setLastError(null);
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data) as WSEnvelope;
            const s = useLiveStore.getState();
            switch (msg.type) {
              case 'tick':
                s.handleTick(msg.payload as WSTickPayload);
                break;
              case 'plan_created':
                s.handlePlanCreated(msg.payload as WSPlanCreatedPayload);
                break;
              case 'attack_blocked':
                s.handleAttackBlocked(msg.payload as WSAttackBlockedPayload, false);
                break;
              case 'proof_confirmed':
                s.handleProofConfirmed(msg.payload as WSProofConfirmedPayload);
                break;
              default:
                break;
            }
          } catch {
            // Ignore malformed frames
          }
        };

        ws.onerror = () => {
          if (unmounted) return;
          useLiveStore.getState().setLastError('WebSocket connection error');
        };

        ws.onclose = () => {
          if (unmounted) return;
          useLiveStore.getState().setConnectionStatus('disconnected');
          reconnectTimer = window.setTimeout(connect, 3000);
        };
      } catch (err) {
        useLiveStore.getState().setConnectionStatus('disconnected');
        useLiveStore.getState().setLastError(err instanceof Error ? err.message : 'WS failed');
        reconnectTimer = window.setTimeout(connect, 3000);
      }
    };

    connect();

    return () => {
      unmounted = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, [mode]);
}
