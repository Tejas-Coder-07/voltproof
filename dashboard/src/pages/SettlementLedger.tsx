import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/v1';

interface OnChainProof {
  id: string;
  tx_hash: string;
  device_id: string;
  flex_kwh: number;
  created_at: string;
}

export const SettlementLedger: React.FC = () => {
  const [proofs, setProofs] = useState<OnChainProof[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/proofs/on-chain`);
      if (!response.ok) {
        throw new Error(`Backend returned HTTP ${response.status}: ${await response.text()}`);
      }
      setProofs((await response.json()) as OnChainProof[]);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load on-chain proofs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#38BDF8]">
            Local Hardhat network
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#F1F5F9]">Settlement Ledger</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Confirmed proofs recorded on-chain. Simulator stubs are excluded.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          className="inline-flex items-center gap-2 rounded-lg border border-[#243247] bg-[#111B2B] px-3 py-2 text-xs text-[#CBD5E1] hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </header>

      {error && (
        <p role="alert" className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 text-sm text-[#FCA5A5]">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-[#243247] bg-[#111B2B]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-[#243247] bg-[#0D1422] text-[#94A3B8]">
              <tr>
                <th className="px-5 py-3 font-medium">Transaction Hash</th>
                <th className="px-5 py-3 font-medium">Device ID</th>
                <th className="px-5 py-3 text-right font-medium">Flex (kWh)</th>
                <th className="px-5 py-3 font-medium">Confirmed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#243247]/70">
              {proofs.map((proof) => (
                <tr key={proof.id} className="hover:bg-[#080D18]/50">
                  <td className="px-5 py-4 font-mono text-[#38BDF8]">
                    {proof.tx_hash}
                  </td>
                  <td className="px-5 py-4 font-mono text-[#F1F5F9]">{proof.device_id}</td>
                  <td className="px-5 py-4 text-right font-mono font-semibold text-[#22C55E]">
                    {proof.flex_kwh.toFixed(3)}
                  </td>
                  <td className="px-5 py-4 text-[#94A3B8]">
                    {new Date(proof.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {!loading && proofs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-[#94A3B8]">
                    No confirmed on-chain proofs yet. Start the demo to stream telemetry and settle a Cloud Pass.
                  </td>
                </tr>
              )}
              {loading && proofs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-[#94A3B8]">
                    Loading on-chain proofs…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
