import React from 'react';
import { Bell, Clock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useLiveStore } from '../../store/liveStore';
import type { PageId } from '../../types';

const PAGE_META: Record<PageId, { title: string; subtitle: string }> = {
  'live-grid': {
    title: 'Live Grid Dashboard',
    subtitle: 'Real-time demand-supply balance, ML forecasting, and active VPP dispatch',
  },
  devices: {
    title: 'Device Fleet',
    subtitle: '40-device distributed flexibility fleet across EV chargers, ACs, and inverters',
  },
  scenarios: {
    title: 'Security & Attack Scenarios',
    subtitle: 'Zero-trust anomaly detection, blast-radius protection, and replay defense',
  },
  proofs: {
    title: 'Proofs & Settlement',
    subtitle: 'Cryptographic flexibility proofs and automated on-chain credit settlement',
  },
  system: {
    title: 'System Status & Architecture',
    subtitle: 'Five-pillar VoltProof pipeline health and backend integration diagnostics',
  },
};

export const Topbar: React.FC = () => {
  const activePage = useLiveStore((s) => s.activePage);
  const mode = useLiveStore((s) => s.mode);
  const connectionStatus = useLiveStore((s) => s.connectionStatus);
  const simTime = useLiveStore((s) => s.simTime);
  const securityAlerts = useLiveStore((s) => s.securityAlerts);
  const setActivePage = useLiveStore((s) => s.setActivePage);
  const theme = useLiveStore((s) => s.theme);
  const toggleTheme = useLiveStore((s) => s.toggleTheme);

  const meta = PAGE_META[activePage];

  return (
    <header className="h-16 px-6 bg-[var(--bg-sidebar)] border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0 shadow-xs">
      <div>
        <h1 className="text-base font-semibold text-[var(--text-primary)] leading-tight">{meta.title}</h1>
        <p className="text-xs text-[var(--text-secondary)] hidden sm:block">{meta.subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Mode Badge */}
        <div
          className={`px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 ${
            mode === 'DEMO'
              ? 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30'
              : connectionStatus === 'connected'
                ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30'
                : 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              mode === 'DEMO'
                ? 'bg-[#38BDF8]'
                : connectionStatus === 'connected'
                  ? 'bg-[#22C55E]'
                  : 'bg-[#F59E0B]'
            }`}
          />
          {mode === 'DEMO' ? 'DEMO MODE' : connectionStatus === 'connected' ? 'LIVE BACKEND' : 'CONNECTING'}
        </div>

        {/* Sim Time */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
          <Clock className="w-3.5 h-3.5 text-[#0EA5E9]" />
          <span className="font-mono text-[var(--text-primary)]">{simTime}</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#0EA5E9]/50 transition-colors"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-[#F59E0B]" /> : <Moon className="w-4 h-4 text-[#0EA5E9]" />}
        </button>

        {/* Notifications */}
        <button
          onClick={() => setActivePage('scenarios')}
          className="relative p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#0EA5E9]/50 transition-colors"
          title="Security Alerts"
        >
          {securityAlerts.length > 0 ? (
            <Bell className="w-4 h-4 text-[#EF4444]" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
          )}
          {securityAlerts.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EF4444] text-[10px] font-bold text-white flex items-center justify-center">
              {securityAlerts.length}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
