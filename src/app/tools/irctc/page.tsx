"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, Train, Search, Clock, Calendar, CheckCircle2,
  RefreshCw, MapPin, User, Sparkles
} from "lucide-react";
import {
  checkPnrStatus, getLiveTrainStatus, POPULAR_TRAINS,
  type PnrData, type LiveTrainStatusData
} from "@/lib/irctcService";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";

export default function IrctcPage() {
  const [activeTab, setActiveTab] = useState<"train" | "pnr">("train");
  const [trainQuery, setTrainQuery] = useState("12301");
  const [pnrQuery, setPnrQuery] = useState("4521987623");
  const [loading, setLoading] = useState(false);
  const [trainResult, setTrainResult] = useState<LiveTrainStatusData | null>(null);
  const [pnrResult, setPnrResult] = useState<PnrData | null>(null);

  const handleTrainSearch = async (num?: string) => {
    const target = num || trainQuery;
    if (!target.trim()) return;
    setLoading(true);
    try {
      const data = await getLiveTrainStatus(target.trim());
      setTrainResult(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handlePnrSearch = async () => {
    if (!pnrQuery.trim()) return;
    setLoading(true);
    try {
      const data = await checkPnrStatus(pnrQuery.trim());
      setPnrResult(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  // Initial load on mount
  useEffect(() => {
    handleTrainSearch("12301");
  }, []);

  return (
    <div className="tool-screen">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">IRCTC Railway Tracker</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/10 text-amber-400 text-xs font-medium mb-3 border border-amber-500/20">
          <Train className="w-3.5 h-3.5" />
          <span>Indian Railway Protocol</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">
          IRCTC Live Train &amp; PNR Status
        </h1>
        <p className="text-zinc-400 text-xs md:text-sm max-w-2xl">
          Search train schedules, live transit running status, station halts, and verified PNR journey confirmations.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-3 mb-8 overflow-x-auto no-scrollbar touch-pan-x">
        <button
          onClick={() => setActiveTab("train")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
            activeTab === "train"
              ? "bg-sky-500/15 border-sky-400 text-sky-300 shadow-sm shadow-sky-500/10"
              : "bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white hover:bg-white/5"
          }`}
        >
          Live Train Running Status
        </button>
        <button
          onClick={() => setActiveTab("pnr")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
            activeTab === "pnr"
              ? "bg-sky-500/15 border-sky-400 text-sky-300 shadow-sm shadow-sky-500/10"
              : "bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white hover:bg-white/5"
          }`}
        >
          10-Digit PNR Status
        </button>
      </div>

      {/* Train Tab */}
      {activeTab === "train" && (
        <div className="space-y-6 max-w-4xl">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleTrainSearch();
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={trainQuery}
                  onChange={e => setTrainQuery(e.target.value)}
                  placeholder="Enter 5-digit train number (e.g. 12301, 12951, 22436)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#111111] border border-white/10 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-white/30"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 text-sm font-bold shadow-lg shadow-sky-500/20 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin text-slate-950" /> : <Train className="w-4 h-4 text-slate-950" />}
                <span>Track Train</span>
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-zinc-500">Popular Trains:</span>
              {POPULAR_TRAINS.map(t => (
                <button
                  key={t.no}
                  onClick={() => {
                    setTrainQuery(t.no);
                    handleTrainSearch(t.no);
                  }}
                  className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/5 transition-colors"
                >
                  {t.no} - {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* Train Status Result */}
          {trainResult && (
            <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-2">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                    Train #{trainResult.train_number}
                  </div>
                  <h3 className="text-xl font-bold text-white">{trainResult.train_name}</h3>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-zinc-200 text-xs font-medium flex items-center gap-1.5 self-start sm:self-auto">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{trainResult.status}</span>
                </div>
              </div>

              {/* Stations List */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Route Station Timeline ({trainResult.stations.length} Key Stops)
                </h4>
                <div className="space-y-2">
                  {trainResult.stations.map((st, i) => (
                    <div
                      key={st.station_code}
                      className="p-3.5 rounded-xl bg-[#111111] border border-white/10 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-white/10 text-zinc-200 border border-white/10 flex items-center justify-center font-bold text-[11px]">
                          {i + 1}
                        </div>
                        <div>
                          <div className="font-semibold text-white text-sm">{st.station_name} ({st.station_code})</div>
                          <div className="text-[11px] text-zinc-500">{st.distance} km from origin</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-zinc-300">{st.entry_time} → {st.departure_time}</div>
                        <div className="text-[11px] text-zinc-500">Halt: {st.halt} min</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Empty State for Train Query */}
          {!trainResult && !loading && (
            <EmptyState
              icon={Train}
              badge="Live Transit Radar"
              title="Results will appear here"
              description="Enter a 5-digit Indian Railways train number or select one of the popular trains above to track live transit running status, station halts, and arrival delays."
            />
          )}
        </div>
      )}

      {/* PNR Tab */}
      {activeTab === "pnr" && (
        <div className="space-y-6 max-w-3xl">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <form
              onSubmit={e => {
                e.preventDefault();
                handlePnrSearch();
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  maxLength={10}
                  value={pnrQuery}
                  onChange={e => setPnrQuery(e.target.value)}
                  placeholder="Enter 10-digit PNR Number"
                  className="w-full px-4 py-2.5 rounded-lg bg-[#111111] border border-white/10 text-white placeholder-zinc-500 text-sm font-mono focus:outline-none focus:border-white/30"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 text-sm font-bold shadow-lg shadow-sky-500/20 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin text-slate-950" /> : <Search className="w-4 h-4 text-slate-950" />}
                <span>Fetch PNR</span>
              </button>
            </form>
          </div>

          {/* Empty State for PNR Query */}
          {!pnrResult && !loading && (
            <EmptyState
              icon={Search}
              badge="PNR Passenger Records"
              title="Results will appear here"
              description="Enter your 10-digit PNR booking number above to check passenger seat confirmations, coach numbers, berth allocation, and live chart status."
            />
          )}

          {pnrResult && (
            <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">PNR #{pnrResult.Pnr}</div>
                  <h3 className="text-xl font-bold text-white">{pnrResult.TrainName} ({pnrResult.TrainNo})</h3>
                  <div className="text-xs text-zinc-400 mt-1">
                    Route: {pnrResult.From} → {pnrResult.To} | Date of Journey: {pnrResult.Doj}
                  </div>
                </div>
                <div className="px-3 py-1 rounded-lg bg-white/10 text-zinc-200 border border-white/15 text-xs font-semibold">
                  {pnrResult.TrainStatus}
                </div>
              </div>

              {/* Passengers */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-3">Passenger Seat Allocations</h4>
                <div className="space-y-2">
                  {pnrResult.PassengerStatus?.map(p => (
                    <div key={p.Number} className="p-3 rounded-xl bg-[#111111] border border-white/10 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-medium text-zinc-200">
                        <User className="w-4 h-4 text-zinc-400" />
                        <span>Passenger #{p.Number}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 rounded bg-white/5 font-mono text-zinc-300">
                          Coach {p.Coach}, Berth {p.Berth}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-white font-medium">
                          {p.CurrentStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
