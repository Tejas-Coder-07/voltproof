import React from 'react';
import {
  Activity,
  Award,
  BatteryCharging,
  Cpu,
  Sun,
  TrendingDown,
} from 'lucide-react';
import { useLiveStore } from '../store/liveStore';
import { KPICard } from '../components/dashboard/KPICard';
import { GapChart } from '../components/dashboard/GapChart';
import { RenewableBreakdown } from '../components/dashboard/RenewableBreakdown';
import { GridStatus } from '../components/dashboard/GridStatus';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';

export const LiveGrid: React.FC = () => {
  const demandKw = useLiveStore((s) => s.demandKw);
  const renewableKw = useLiveStore((s) => s.renewableKw);
  const currentGapKw = useLiveStore((s) => s.currentGapKw);
  const flexibleCapacityKw = useLiveStore((s) => s.flexibleCapacityKw);
  const devices = useLiveStore((s) => s.devices);
  const creditsEarned = useLiveStore((s) => s.creditsEarned);

  const activeDevices = devices.filter((d) => d.status !== 'offline' && d.status !== 'quarantined').length;

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard
          label="Grid Demand"
          value={demandKw}
          unit="kW"
          subtext="Feeder aggregate load"
          icon={<Activity className="w-4 h-4" />}
          accent="blue"
        />
        <KPICard
          label="Renewable Gen"
          value={renewableKw}
          unit="kW"
          subtext="Solar + Wind combined"
          icon={<Sun className="w-4 h-4" />}
          accent="green"
        />
        <KPICard
          label="Current Grid Gap"
          value={currentGapKw}
          unit="kW"
          subtext={currentGapKw > 150 ? 'Flex dispatch required' : 'Within normal margin'}
          icon={<TrendingDown className="w-4 h-4" />}
          accent={currentGapKw > 150 ? 'amber' : 'green'}
        />
        <KPICard
          label="Flexible Capacity"
          value={flexibleCapacityKw}
          unit="kW"
          subtext="Available sheddable load"
          icon={<BatteryCharging className="w-4 h-4" />}
          accent="blue"
        />
        <KPICard
          label="Active Devices"
          value={`${activeDevices}/${devices.length}`}
          subtext="Verified & online"
          icon={<Cpu className="w-4 h-4" />}
          accent="green"
        />
        <KPICard
          label="Credits Earned"
          value={creditsEarned}
          unit="VPT"
          subtext="Settled on-chain"
          icon={<Award className="w-4 h-4" />}
          accent="blue"
        />
      </div>

      {/* Main Chart + Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <GapChart />
        </div>
        <RenewableBreakdown />
      </div>

      {/* Status + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GridStatus />
        <div className="lg:col-span-2">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
};
