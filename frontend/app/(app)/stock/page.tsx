"use client";

import { useEffect, useMemo, useState } from "react";

type StockRow = {
  id?: string;
  item_name?: string;
  sku?: string;
  quantity?: number;
  location?: string;
  created_at?: string;
};

export default function StockPage() {
  const [rows, setRows] = useState<StockRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8080/inventory")
      .then((res) => res.json())
      .then((data) => {
        setRows(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load stock.");
        setLoading(false);
      });
  }, []);

  const totalSkus = new Set(rows.map((r) => r.sku).filter(Boolean)).size;
  const lowStockItems = rows.filter((r) => (r.quantity ?? 0) > 0 && (r.quantity ?? 0) < 10).length;

  const totalUnits = useMemo(() => {
    return rows.reduce((sum, row) => sum + (row.quantity ?? 0), 0);
  }, [rows]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Stock</h1>
        <p className="mt-2 text-sm text-slate-500">
          Current inventory visibility across the warehouse.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Total SKUs" value={totalSkus} />
        <MetricCard label="Low stock items" value={lowStockItems} />
        <MetricCard label="Total units" value={totalUnits} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold">Inventory view</h2>
          <p className="text-sm text-slate-500">
            Review current item counts and warehouse locations.
          </p>
        </div>

        <div className="p-5">
          {loading && <p className="text-sm text-slate-500">Loading stock...</p>}
          {error && <p className="text-sm text-red-500">{error}</p>}

          {!loading && !error && rows.length === 0 && (
            <p className="text-sm text-slate-500">No stock data found yet.</p>
          )}

          {!loading && !error && rows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3 pr-4 font-medium">Item</th>
                    <th className="py-3 pr-4 font-medium">SKU</th>
                    <th className="py-3 pr-4 font-medium">Qty</th>
                    <th className="py-3 pr-4 font-medium">Location</th>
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
                      <td className="py-4 pr-4">
                        <QuantityBadge quantity={row.quantity ?? 0} />
                      </td>
                      <td className="py-4 pr-4 text-slate-600">{row.location || "-"}</td>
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

function QuantityBadge({ quantity }: { quantity: number }) {
  const styles =
    quantity < 10
      ? "bg-red-100 text-red-700"
      : "bg-emerald-100 text-emerald-700";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${styles}`}>
      {quantity}
    </span>
  );
}