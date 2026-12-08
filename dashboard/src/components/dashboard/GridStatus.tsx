import React from 'react';
import { AlertTriangle, CheckCircle2, Cpu, Zap } from 'lucide-react';
import { useLiveStore } from '../../store/liveStore';

export const GridStatus: React.FC = () => {
  const currentGapKw = useLiveStore((s) => s.currentGapKw);
  const activeEventId = useLiveStore((s) => s.activeEventId);
  const dispatchStatus = useLiveStore((s) => s.dispatchStatus);
  const devices = useLiveStore((s) => s.devices);
  const activities = useLiveStore((s) => s.activities);

  const flexActiveCount = devices.filter(
    (d) => d.status === 'flex_active' || d.dispatchState === 'shifting'
  ).length;
  const quarantinedCount = devices.filter((d) => d.status === 'quarantined').length;
  const latestEvent = activities[0];

  const isStressed = currentGapKw > 80;

  return (
    <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#F1F5F9]">Grid Condition & Dispatch</h2>
        <span
          className={`px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1.5 ${
            isStressed
              ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
              : 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
          }`}
        >
          {isStressed ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5" />
              Flex Deficit
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              Balanced
            </>
          )}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
          <div className="text-[#94A3B8]">Active Flex Event</div>
          <div className="mt-1 font-mono font-semibold text-[#38BDF8]">
            {activeEventId ?? 'None'}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
          <div className="text-[#94A3B8]">Optimizer State</div>
          <div className="mt-1 font-semibold text-[#F1F5F9] flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#38BDF8]" />
            {dispatchStatus}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
          <div className="text-[#94A3B8]">Devices Shedding</div>
          <div className="mt-1 font-semibold text-[#F1F5F9] flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#22C55E]" />
            {flexActiveCount} Active
          </div>
        </div>
        <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
          <div className="text-[#94A3B8]">Quarantined</div>
          <div
            className={`mt-1 font-semibold ${
              quarantinedCount > 0 ? 'text-[#EF4444]' : 'text-[#94A3B8]'
            }`}
          >
            {quarantinedCount} Devices
          </div>
        </div>
      </div>

      {latestEvent && (
        <div className="p-3 rounded-lg bg-[#0D1422] border border-[#243247] text-xs">
          <div className="flex items-center justify-between text-[#94A3B8] mb-1">
            <span>Latest System Event</span>
            <span className="font-mono">{latestEvent.timestamp}</span>
          </div>
          <div className="font-medium text-[#F1F5F9]">{latestEvent.title}</div>
          <div className="text-[#94A3B8] mt-0.5 truncate">{latestEvent.detail}</div>
        </div>
      )}
    </div>
  );
};
