import React from 'react';
import { ShieldAlert, Zap, RotateCcw, AlertOctagon, Trash2 } from 'lucide-react';
import { useLiveStore } from '../store/liveStore';
import { triggerMockScenario } from '../mock/mockScenarios';
import type { AttackScenarioType } from '../types';

export const Scenarios: React.FC = () => {
  const mode = useLiveStore((s) => s.mode);
  const securityAlerts = useLiveStore((s) => s.securityAlerts);
  const clearAlerts = useLiveStore((s) => s.clearAlerts);

  const runScenario = (scenario: AttackScenarioType) => {
    // In DEMO mode (or when backend scenario endpoint is not wired), run clearly-labeled mock scenario
    triggerMockScenario(scenario);
  };

  return (
    <div className="space-y-6">
      {/* Mode Notice */}
      <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#F1F5F9]">
            Interactive Zero-Trust Attack Simulator
          </h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            {mode === 'DEMO'
              ? 'Running in DEMO MODE — scenarios simulate VoltProof anomaly detection, blast-radius protection, and nonce replay defense.'
              : 'Connected to LIVE BACKEND — security alerts also stream from /v1/ws.'}
          </p>
        </div>
        {securityAlerts.length > 0 && (
          <button
            onClick={clearAlerts}
            className="px-3 py-1.5 rounded-lg bg-[#080D18] border border-[#243247] text-xs text-[#94A3B8] hover:text-[#F1F5F9] flex items-center gap-1.5 self-start"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Alerts
          </button>
        )}
      </div>

      {/* 3 Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Fake Flex */}
        <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 flex items-center justify-center text-[#EF4444] mb-4">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-[#F1F5F9]">A. Fake Flex Attack</h3>
            <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
              A malicious device reports flexibility (8.5 kW) that it did not actually deliver.
              Feeder-level cross-check detects the discrepancy and blocks the invalid proof.
            </p>
          </div>
          <button
            onClick={() => runScenario('fake_flex')}
            className="mt-5 w-full py-2 px-3 rounded-lg bg-[#EF4444]/15 hover:bg-[#EF4444]/25 border border-[#EF4444]/40 text-xs font-semibold text-[#EF4444] transition-colors"
          >
            Simulate Fake Flex
          </button>
        </div>

        {/* Botnet Burst */}
        <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B] mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-[#F1F5F9]">B. Botnet Burst Attack</h3>
            <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
              Multiple compromised devices attempt to switch simultaneously, threatening feeder
              stability. Blast-radius protection rate-limits and blocks excess commands.
            </p>
          </div>
          <button
            onClick={() => runScenario('botnet_burst')}
            className="mt-5 w-full py-2 px-3 rounded-lg bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/40 text-xs font-semibold text-[#F59E0B] transition-colors"
          >
            Simulate Botnet Burst
          </button>
        </div>

        {/* Replay Attack */}
        <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8] mb-4">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-[#F1F5F9]">C. Replay Attack</h3>
            <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
              An attacker reuses a previously captured signed telemetry reading. Nonce registry
              validation detects the stale nonce and rejects the replayed message.
            </p>
          </div>
          <button
            onClick={() => runScenario('replay_attack')}
            className="mt-5 w-full py-2 px-3 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/40 text-xs font-semibold text-[#38BDF8] transition-colors"
          >
            Simulate Replay Attack
          </button>
        </div>
      </div>

      {/* Security Alerts Log */}
      <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[#F1F5F9]">Security Incident & Block Log</h3>
          <span className="text-xs text-[#94A3B8]">{securityAlerts.length} blocked</span>
        </div>

        {securityAlerts.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#94A3B8] border border-dashed border-[#243247] rounded-lg">
            No active security incidents. Trigger a scenario above to inspect VoltProof&apos;s defense pipeline.
          </div>
        ) : (
          <div className="space-y-3">
            {securityAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/40 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#EF4444] font-semibold text-sm">
                    <AlertOctagon className="w-4 h-4 shrink-0" />
                    <span>{alert.title}</span>
                    {alert.isMock && (
                      <span className="px-1.5 py-0.5 text-[10px] rounded bg-[#080D18] text-[#94A3B8] border border-[#243247]">
                        SIMULATED
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-[#94A3B8]">{alert.timestamp}</span>
                </div>

                <p className="text-xs text-[#F1F5F9]">{alert.reason}</p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-[#94A3B8]">Affected:</span>
                  {alert.affectedDevices.map((dev) => (
                    <span
                      key={dev}
                      className="px-2 py-0.5 rounded bg-[#080D18] border border-[#EF4444]/30 font-mono text-[11px] text-[#EF4444]"
                    >
                      {dev}
                    </span>
                  ))}
                </div>

                {Object.keys(alert.details).length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                    {Object.entries(alert.details).map(([k, v]) => (
                      <div key={k} className="p-2 rounded bg-[#080D18]/80 border border-[#243247] text-[11px]">
                        <div className="text-[#94A3B8] capitalize">{k.replace(/([A-Z])/g, ' $1')}</div>
                        <div className="font-mono text-[#F1F5F9] mt-0.5">{String(v)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
