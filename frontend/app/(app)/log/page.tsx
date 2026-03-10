"use client";

import { useEffect, useMemo, useState } from "react";

type EventRow = {
  id?: string;
  item_name?: string;
  sku?: string;
  quantity?: number;
  movement_type?: string;
  created_at?: string;
};

export default function LogPage() {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8080/events")
      .then((res) => res.json())
      .then((data) => {
        setRows(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load event log.");
        setLoading(false);
      });
  }, []);

  const totalEvents = rows.length;

  const goodsIn = useMemo(() => {
    return rows.filter(
      (row) =>
        row.movement_type?.toLowerCase().includes("in") ||
        row.movement_type?.toLowerCase().includes("receive")
    ).length;
  }, [rows]);

  const goodsOut = useMemo(() => {
    return rows.filter(
      (row) =>
        row.movement_type?.toLowerCase().includes("out") ||
        row.movement_type?.toLowerCase().includes("dispatch")
    ).length;
  }, [rows]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Log</h1>
        <p className="mt-2 text-sm text-slate-500">
          Warehouse movement history and event trail.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Total events" value={totalEvents} />
        <MetricCard label="Goods in" value={goodsIn} />
        <MetricCard label="Goods out" value={goodsOut} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold">Recent activity</h2>
          <p className="text-sm text-slate-500">
            Track inventory movements and stock events.
          </p>
        </div>

        <div className="p-5">
          {loading && <p className="text-sm text-slate-500">Loading log...</p>}
          {error && <p className="text-sm text-red-500">{error}</p>}

          {!loading && !error && rows.length === 0 && (
            <p className="text-sm text-slate-500">No events found yet.</p>
          )}

          {!loading && !error && rows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3 pr-4 font-medium">Item</th>
                    <th className="py-3 pr-4 font-medium">SKU</th>
                    <th className="py-3 pr-4 font-medium">Qty</th>
                    <th className="py-3 pr-4 font-medium">Type</th>
                    <th className="py-3 pr-4 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={row.id || i} className="border-b border-slate-100 last:border-0">
                      <td className="py-4 pr-4 font-medium text-slate-900">
                        {row.item_name || "-"}
                      </td>
                      <td className="py-4 pr-4 text-slate-600">{row.sku || "-"}</td>
                      <td className="py-4 pr-4 text-slate-600">{row.quantity ?? "-"}</td>
                      <td className="py-4 pr-4">
                        <StatusBadge value={row.movement_type || "Unknown"} />
                      </td>
                      <td className="py-4 pr-4 text-slate-600">
                        {row.created_at
                          ? new Date(row.created_at).toLocaleString()
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function StatusBadge({ value }: { value: string }) {
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
      {value}
    </span>
  );
}