import React, { useState } from 'react';
import { CheckCircle2, Clock, XCircle, Lock, FileCheck2 } from 'lucide-react';
import { round2, useLiveStore } from '../store/liveStore';
import type { ProofRecord, ProofStatus } from '../types';

const STATUS_BADGE: Record<ProofStatus, { cls: string; icon: React.ReactNode; label: string }> = {
  verified: {
    cls: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
    icon: <CheckCircle2 className="w-3 h-3" />,
    label: 'Verified',
  },
  pending: {
    cls: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    icon: <Clock className="w-3 h-3" />,
    label: 'Pending',
  },
  rejected: {
    cls: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
    icon: <XCircle className="w-3 h-3" />,
    label: 'Rejected',
  },
};

export const Proofs: React.FC = () => {
  const proofs = useLiveStore((s) => s.proofs);
  const creditsEarned = useLiveStore((s) => s.creditsEarned);
  const [selected, setSelected] = useState<ProofRecord | null>(null);
  const activeSelected = selected ?? proofs[0] ?? null;

  const verifiedCount = proofs.filter((p) => p.status === 'verified').length;
  const pendingCount = proofs.filter((p) => p.status === 'pending').length;
  const rejectedCount = proofs.filter((p) => p.status === 'rejected').length;

  return (
    <div className="space-y-6">
      {/* Top Banner: Formula & Privacy */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-2 bg-[#111B2B] border border-[#243247] rounded-xl p-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#38BDF8]" />
              Privacy-Preserving On-Chain Settlement
            </div>
            <div className="text-sm font-semibold text-[#F1F5F9] mt-1">
              Flex (kWh) = Baseline (kWh) − Actual (kWh)
            </div>
            <p className="text-xs text-[#94A3B8] mt-1">
              Only cryptographic proof hashes are recorded on-chain; raw device meter readings stay private.
            </p>
          </div>
        </div>

        <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-4">
          <div className="text-xs text-[#94A3B8]">Proofs Summary</div>
          <div className="mt-2 flex items-center gap-3 text-xs font-medium">
            <span className="text-[#22C55E]">{verifiedCount} Verified</span>
            <span className="text-[#F59E0B]">{pendingCount} Pending</span>
            <span className="text-[#EF4444]">{rejectedCount} Rejected</span>
          </div>
        </div>

        <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-4">
          <div className="text-xs text-[#94A3B8]">Total Credits Issued</div>
          <div className="mt-1 text-2xl font-bold text-[#38BDF8] font-mono">
            {round2(creditsEarned).toFixed(2)} <span className="text-xs font-normal text-[#94A3B8]">VPT</span>
          </div>
        </div>
      </div>

      {/* Table + Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-[#111B2B] border border-[#243247] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#243247] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F1F5F9]">Flexibility Proofs Ledger</h2>
            <span className="text-xs text-[#94A3B8]">Click a row to inspect payload</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#243247] text-[#94A3B8] bg-[#0D1422]">
                  <th className="py-3 px-4 font-medium">Proof ID</th>
                  <th className="py-3 px-4 font-medium">Device</th>
                  <th className="py-3 px-4 font-medium">Baseline / Actual</th>
                  <th className="py-3 px-4 font-medium">Flex (kWh)</th>
                  <th className="py-3 px-4 font-medium">Credits</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#243247]/70">
                {proofs.map((proof) => {
                  const st = STATUS_BADGE[proof.status];
                  const isSelected = activeSelected?.proofId === proof.proofId;
                  return (
                    <tr
                      key={proof.proofId}
                      onClick={() => setSelected(proof)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#38BDF8]/10' : 'hover:bg-[#080D18]/60'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-[#F1F5F9]">
                        {proof.proofId}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#94A3B8]">{proof.deviceId}</td>
                      <td className="py-3 px-4 font-mono text-[#94A3B8]">
                        {proof.baselineKwh} / {proof.actualKwh}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#38BDF8] font-semibold">
                        {proof.flexDeliveredKwh}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#F1F5F9]">
                        +{proof.creditsEarned}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold ${st.cls}`}
                        >
                          {st.icon}
                          {st.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Proof Detail */}
        <div className="bg-[#111B2B] border border-[#243247] rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <FileCheck2 className="w-4 h-4 text-[#38BDF8]" />
            <h3 className="text-sm font-semibold text-[#F1F5F9]">Proof Inspector</h3>
          </div>

          {activeSelected ? (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
                <div className="text-[#94A3B8]">Proof & Event</div>
                <div className="font-mono text-[#F1F5F9] mt-1">
                  {activeSelected.proofId} • {activeSelected.eventId}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
                <div className="text-[#94A3B8]">Device Hash (On-Chain)</div>
                <div className="font-mono text-[#38BDF8] mt-1 break-all">{activeSelected.deviceHash}</div>
              </div>

              <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
                <div className="text-[#94A3B8]">Proof Hash</div>
                <div className="font-mono text-[#F1F5F9] mt-1 break-all">{activeSelected.proofHash}</div>
              </div>

              <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247]">
                <div className="text-[#94A3B8]">Transaction Hash (Local Hardhat)</div>
                <div className="font-mono text-[#F1F5F9] mt-1 break-all">{activeSelected.txHash}</div>
              </div>

              <div className="p-3 rounded-lg bg-[#080D18] border border-[#243247] flex items-center justify-between">
                <span className="text-[#94A3B8]">Settlement Formula</span>
                <span className="font-mono text-[#22C55E]">
                  {activeSelected.baselineKwh} − {activeSelected.actualKwh} = {activeSelected.flexDeliveredKwh} kWh
                </span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#94A3B8]">No proofs recorded yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};
