import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useLiveStore } from '../../store/liveStore';

function formatIsoTime(value: string): string {
  if (!value || value === '--:--:--') return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export const GapChart: React.FC = () => {
  const gridSeries = useLiveStore((s) => s.gridSeries);

  return (
    <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-sm font-semibold text-[#F1F5F9]">
            Grid Demand vs. Renewable Generation & Forecasted Gap
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Real-time kW telemetry with ML-predicted supply-demand gap
          </p>
        </div>
        <span className="text-[11px] px-2 py-1 rounded bg-[#080D18] border border-[#243247] text-[#38BDF8] self-start">
          15-min ML Forecast Active
        </span>
      </div>

      <div className="h-72 w-full">
        {gridSeries.length === 0 ? (
          <div className="h-full w-full flex items-center justify-center rounded-lg border border-dashed border-[#243247] text-xs text-[#94A3B8]">
            Waiting for live WebSocket tick telemetry from backend...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={gridSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="renewGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gapGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#243247" vertical={false} />
              <XAxis
                dataKey="time"
                tickFormatter={formatIsoTime}
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#243247' }}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                unit=" kW"
                width={56}
              />
              <Tooltip
                labelFormatter={(label) => formatIsoTime(String(label))}
                contentStyle={{
                  backgroundColor: '#0D1422',
                  borderColor: '#243247',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#F1F5F9',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="demandKw"
                name="Grid Demand (kW)"
                stroke="#38BDF8"
                strokeWidth={2}
                fill="url(#demandGrad)"
              />
              <Area
                type="monotone"
                dataKey="renewableKw"
                name="Renewable Gen (kW)"
                stroke="#22C55E"
                strokeWidth={2}
                fill="url(#renewGrad)"
              />
              <Area
                type="monotone"
                dataKey="gapKw"
                name="Actual Gap (kW)"
                stroke="#F59E0B"
                strokeWidth={2}
                fill="url(#gapGrad)"
              />
              <Area
                type="monotone"
                dataKey="predictedGapKw"
                name="Predicted Gap (kW)"
                stroke="#EF4444"
                strokeWidth={1.5}
                strokeDasharray="5 5"
                fill="none"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
