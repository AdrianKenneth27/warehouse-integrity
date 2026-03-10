"use client";

import { useEffect, useMemo, useState } from "react";

type AuditRow = {
  id?: string;
  ledger_date?: string;
  root_hash?: string;
  status?: string;
  created_at?: string;
};

export default function AuditPage() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8080/verify")
      .then((res) => res.json())
      .then((data) => {
        setRows(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load audit data.");
        setLoading(false);
      });
  }, []);

  const latestStatus = rows[0]?.status || "No data";

  const mismatches = useMemo(() => {
    return rows.filter((row) => row.status?.toLowerCase() === "mismatch").length;
  }, [rows]);

  const verifiedDays = useMemo(() => {
    return rows.filter((row) => row.status?.toLowerCase() === "ok").length;
  }, [rows]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Audit</h1>
        <p className="mt-2 text-sm text-slate-500">
          Verification history, integrity checks, and audit proof.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricTextCard label="Latest status" value={latestStatus} />
        <MetricCard label="Mismatches" value={mismatches} />
        <MetricCard label="Verified days" value={verifiedDays} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold">Audit ledger</h2>
          <p className="text-sm text-slate-500">
            Review integrity status, root hashes, and verification records.
          </p>
        </div>

        <div className="p-5">
          {loading && <p className="text-sm text-slate-500">Loading audit...</p>}
          {error && <p className="text-sm text-red-500">{error}</p>}

          {!loading && !error && rows.length === 0 && (
            <p className="text-sm text-slate-500">No audit records found yet.</p>
          )}

          {!loading && !error && rows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-3 pr-4 font-medium">Ledger Date</th>
                    <th className="py-3 pr-4 font-medium">Root Hash</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 pr-4 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={row.id || i} className="border-b border-slate-100 last:border-0">
                      <td className="py-4 pr-4 text-slate-900">
                        {row.ledger_date || "-"}
                      </td>
                      <td className="py-4 pr-4 text-slate-600 break-all max-w-md">
                        {row.root_hash || "-"}
                      </td>
                      <td className="py-4 pr-4">
                        <AuditStatusBadge status={row.status || "Unknown"} />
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

function MetricTextCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function AuditStatusBadge({ status }: { status: string }) {
  const lower = status.toLowerCase();

  const styles =
    lower === "ok"
      ? "bg-emerald-100 text-emerald-700"
      : lower === "mismatch"
      ? "bg-red-100 text-red-700"
      : "bg-amber-100 text-amber-700";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${styles}`}>
      {status}
    </span>
  );
}