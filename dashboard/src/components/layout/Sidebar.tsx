import React from 'react';
import {
  Activity,
  Cpu,
  ShieldAlert,
  FileCheck2,
  ServerCog,
  Zap,
  Radio,
} from 'lucide-react';
import { useLiveStore } from '../../store/liveStore';
import type { PageId } from '../../types';

const NAV_ITEMS: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'live-grid', label: 'Live Grid', icon: Activity },
  { id: 'devices', label: 'Device Fleet', icon: Cpu },
  { id: 'scenarios', label: 'Security & Scenarios', icon: ShieldAlert },
  { id: 'proofs', label: 'Proofs & Settlement', icon: FileCheck2 },
  { id: 'system', label: 'System Status', icon: ServerCog },
];

export const Sidebar: React.FC = () => {
  const activePage = useLiveStore((s) => s.activePage);
  const setActivePage = useLiveStore((s) => s.setActivePage);
  const mode = useLiveStore((s) => s.mode);
  const setMode = useLiveStore((s) => s.setMode);
  const connectionStatus = useLiveStore((s) => s.connectionStatus);
  const securityAlerts = useLiveStore((s) => s.securityAlerts);

  const statusColor =
    connectionStatus === 'connected'
      ? 'bg-[#22C55E]'
      : connectionStatus === 'demo'
        ? 'bg-[#38BDF8]'
        : connectionStatus === 'connecting'
          ? 'bg-[#F59E0B]'
          : 'bg-[#EF4444]';

  return (
    <aside className="w-64 shrink-0 bg-[#0D1422] border-r border-[#243247] flex flex-col justify-between min-h-screen">
      <div>
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#243247]">
          <div className="w-9 h-9 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-[#F1F5F9] tracking-tight leading-none">
              VoltProof
            </div>
            <div className="text-[11px] text-[#94A3B8] mt-1">
              Proof-of-Flex VPP
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#38BDF8]/12 text-[#38BDF8] border border-[#38BDF8]/25'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#111B2B] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'scenarios' && securityAlerts.length > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30">
                    {securityAlerts.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Status */}
      <div className="p-4 border-t border-[#243247] space-y-3">
        <div className="bg-[#111B2B] border border-[#243247] rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#94A3B8] flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-[#38BDF8]" />
              Telemetry Mode
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                mode === 'DEMO'
                  ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'bg-[#22C55E]/15 text-[#22C55E]'
              }`}
            >
              {mode === 'DEMO' ? 'DEMO MODE' : 'LIVE BACKEND'}
            </span>
          </div>

          <button
            onClick={() => setMode(mode === 'DEMO' ? 'LIVE' : 'DEMO')}
            className="w-full py-1.5 px-2 rounded bg-[#080D18] hover:bg-[#162235] border border-[#243247] text-[11px] text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
          >
            Switch to {mode === 'DEMO' ? 'Live Backend' : 'Demo Mode'}
          </button>

          <div className="flex items-center justify-between text-xs pt-1 border-t border-[#243247]/70">
            <span className="text-[#94A3B8]">Connection</span>
            <span className="flex items-center gap-1.5 text-[#F1F5F9] capitalize">
              <span className={`w-2 h-2 rounded-full ${statusColor}`} />
              {connectionStatus}
            </span>
          </div>
        </div>

        <div className="text-[11px] text-[#94A3B8] px-1 flex items-center justify-between">
          <span>Helios Sprint 2026</span>
          <span className="text-[#38BDF8]">v1.0</span>
        </div>
      </div>
    </aside>
  );
};
