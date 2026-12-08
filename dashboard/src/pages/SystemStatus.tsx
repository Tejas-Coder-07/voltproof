import React from 'react';
import { Server, Shield, Cpu, Database, Activity } from 'lucide-react';
import { useLiveStore } from '../store/liveStore';

const PILLARS = [
  {
    name: '1. SIGN',
    desc: 'Edge agents digitally sign device meter readings with Ed25519.',
    icon: Cpu,
    status: 'Operational',
  },
  {
    name: '2. FORECAST',
    desc: 'ML predicts grid demand-supply gaps 15–60 minutes ahead.',
    icon: Activity,
    status: 'Operational',
  },
  {
    name: '3. DISPATCH',
    desc: 'Optimizer distributes load reduction fairly within owner limits.',
    icon: Server,
    status: 'Operational',
  },
  {
    name: '4. PROVE',
    desc: 'Flexibility hashes recorded on-chain for automated settlement.',
    icon: Database,
    status: 'Operational',
  },
  {
    name: '5. PROTECT',
    desc: 'Zero-trust security blocks fake flex, replay, and botnet bursts.',
    icon: Shield,
    status: 'Operational',
  },
];

export const SystemStatus: React.FC = () => {
  const mode = useLiveStore((s) => s.mode);
  const connectionStatus = useLiveStore((s) => s.connectionStatus);
  const lastError = useLiveStore((s) => s.lastError);

  return (
    <div className="space-y-6">
      <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-[#F1F5F9] mb-4">
          VoltProof Five-Pillar Architecture
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.name}
                className="p-4 rounded-xl bg-[#080D18] border border-[#243247] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Icon className="w-4 h-4 text-[#38BDF8]" />
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#22C55E]/15 text-[#22C55E]">
                      {p.status}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#F1F5F9]">{p.name}</div>
                  <p className="text-[11px] text-[#94A3B8] mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5 space-y-3 text-xs">
        <h3 className="text-sm font-semibold text-[#F1F5F9]">Backend Integration Diagnostics</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
            <div className="text-[#94A3B8]">Active Mode</div>
            <div className="font-mono text-[#F1F5F9] mt-1">{mode}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
            <div className="text-[#94A3B8]">WebSocket State</div>
            <div className="font-mono text-[#38BDF8] mt-1 capitalize">{connectionStatus}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
            <div className="text-[#94A3B8]">Configured WS URL</div>
            <div className="font-mono text-[#F1F5F9] mt-1 truncate">
              {import.meta.env.VITE_WS_URL || 'ws://localhost:8000/v1/ws'}
            </div>
          </div>
        </div>
        {lastError && (
          <div className="p-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444]">
            Last connection error: {lastError}
          </div>
        )}
      </div>
    </div>
  );
};
