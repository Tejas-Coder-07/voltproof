import React from 'react';

interface KPICardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtext: string;
  icon: React.ReactNode;
  accent?: 'blue' | 'green' | 'amber' | 'red' | 'neutral';
}

const ACCENT_MAP = {
  blue: 'text-[#38BDF8] bg-[#38BDF8]/10 border-[#38BDF8]/25',
  green: 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/25',
  amber: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/25',
  red: 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/25',
  neutral: 'text-[#94A3B8] bg-[#1E293B] border-[#243247]',
};

export const KPICard: React.FC<KPICardProps> = ({
  label,
  value,
  unit,
  subtext,
  icon,
  accent = 'blue',
}) => {
  return (
    <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-4 hover:border-[#38BDF8]/40 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
          {label}
        </span>
        <div className={`p-2 rounded-lg border ${ACCENT_MAP[accent]}`}>{icon}</div>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-2xl font-bold text-[#F1F5F9] tracking-tight">{value}</span>
        {unit && <span className="text-xs font-medium text-[#94A3B8]">{unit}</span>}
      </div>

      <p className="mt-1.5 text-xs text-[#94A3B8] truncate">{subtext}</p>
    </div>
  );
};
