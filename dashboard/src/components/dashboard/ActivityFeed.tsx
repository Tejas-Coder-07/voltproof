import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileCheck2,
  ShieldAlert,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { useLiveStore } from '../../store/liveStore';
import type { ActivityType } from '../../types';

const ICON_MAP: Record<ActivityType, React.ReactNode> = {
  reading: <Activity className="w-4 h-4 text-[#38BDF8]" />,
  dip: <TrendingDown className="w-4 h-4 text-[#F59E0B]" />,
  forecast: <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />,
  dispatch: <Zap className="w-4 h-4 text-[#38BDF8]" />,
  command: <Cpu className="w-4 h-4 text-[#38BDF8]" />,
  proof: <FileCheck2 className="w-4 h-4 text-[#22C55E]" />,
  credits: <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />,
  security: <ShieldAlert className="w-4 h-4 text-[#EF4444]" />,
};

export const ActivityFeed: React.FC = () => {
  const activities = useLiveStore((s) => s.activities);

  return (
    <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[#F1F5F9]">Recent Grid & Pipeline Activity</h2>
        <span className="text-xs text-[#94A3B8]">{activities.length} events</span>
      </div>

      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {activities.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-[#080D18] border border-[#243247]/80"
          >
            <div className="mt-0.5 shrink-0">{ICON_MAP[item.type]}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#F1F5F9] truncate">{item.title}</span>
                <span className="text-[11px] font-mono text-[#94A3B8] shrink-0">
                  {item.timestamp}
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] mt-0.5">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
