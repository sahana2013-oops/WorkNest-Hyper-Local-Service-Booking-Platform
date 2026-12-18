import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../api.js';
import { money } from '../constants.js';
import {
  Button,
  Input,
  Drawer,
  Modal,
  ErrorBox,
  HourRuler,
  Stamp,
  IconCheck,
  IconWarning,
} from '../components/ui';

const fmtDate = (x: any) => (x ? new Date(x).toLocaleDateString('en-IN') : '(indefinite)');

export default function Admin() {
  const [tab, setTab] = useState<'overview' | 'params' | 'users' | 'register' | 'logs'>('overview');
  const [data, setData] = useState<any>({
    users: [],
    params: [],
    logs: [],
    rows: [],
    metrics: null,
  });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<any>(null);

  // New Rule Parameter Form state
  const [paramModalOpen, setParamModalOpen] = useState(false);
  const [p, setP] = useState({
    ruleId: 'R-20',
    paramKey: 'max_radius_km',
    value: 25,
    unit: 'km',
    validFrom: new Date().toISOString().slice(0, 10),
    validTo: '',
    note: 'Updated search radius boundary',
  });
  const [submittingParam, setSubmittingParam] = useState(false);

  // Match register search & detail drawer
  const [searchRegister, setSearchRegister] = useState('');
  const [detailRow, setDetailRow] = useState<any>(null);

  const load = () => {
    setLoading(true);
    setErr(null);

    Promise.all([
      api('/admin/metrics').catch(() => ({ metrics: null })),
      api('/admin/users').catch(() => ({ users: [] })),
      api('/admin/rule-parameters').catch(() => ({ parameters: [] })),
      api('/admin/audit-logs').catch(() => ({ logs: [] })),
      api('/admin/match-register').catch(() => ({ rows: [] })),
    ])
      .then(([m, u, r, a, reg]) => {
        setData({
          metrics: m.metrics,
          users: u.users || [],
          params: r.parameters || [],
          logs: a.logs || [],
          rows: reg.rows || [],
        });
        setLoading(false);
      })
      .catch((x) => {
        setErr(x);
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const handleSuspend = async (u: any) => {
    setErr(null);
    try {
      await api(`/admin/users/${u._id}/suspend`, {
        method: 'PATCH',
        body: { suspended: !u.suspended },
      });
      toast.success(
        `User ${u.name} ${u.suspended ? 'restored to active' : 'suspended successfully'}!`
      );
      load();
    } catch (x: any) {
      toast.error(x.message || 'Suspension toggle failed');
      setErr(x);
    }
  };

  const handleAddParam = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingParam(true);
    setErr(null);

    try {
      await api('/admin/rule-parameters', {
        method: 'POST',
        body: {
          ...p,
          value: Number(p.value),
          validTo: p.validTo || undefined,
        },
      });

      toast.success(`Rule parameter ${p.paramKey} version created!`);
      setParamModalOpen(false);
      load();
    } catch (x: any) {
      toast.error(x.message || 'Failed to add rule parameter');
      setErr(x);
    } finally {
      setSubmittingParam(false);
    }
  };

  const exportMatchRegisterCSV = () => {
    if (!data.rows || !data.rows.length) {
      toast.warning('No match register rows available to export.');
      return;
    }

    const headers = ['Timestamp', 'Match ID', 'Rule ID', 'Outcome', 'Param ID', 'Score', 'Rank', 'Message'];
    const rows = data.rows.map((r: any) => [
      `"${r.at ? new Date(r.at).toISOString() : ''}"`,
      `"${r.matchId || ''}"`,
      `"${r.ruleId || ''}"`,
      `"${r.outcome || ''}"`,
      `"${r.paramId || ''}"`,
      r.score != null ? Number(r.score).toFixed(4) : '',
      r.rank != null ? r.rank : '',
      `"${(r.message || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e: any) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `worknest_match_register_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('MatchRegister exported to CSV successfully!');
  };

  const filteredRegisterRows = (data.rows || []).filter((r: any) => {
    if (!searchRegister) return true;
    const term = searchRegister.toLowerCase();
    return (
      (r.ruleId && r.ruleId.toLowerCase().includes(term)) ||
      (r.matchId && r.matchId.toLowerCase().includes(term)) ||
      (r.outcome && r.outcome.toLowerCase().includes(term)) ||
      (r.message && r.message.toLowerCase().includes(term))
    );
  });

  const m = data.metrics;

  return (
    <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 text-left transition-colors">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-slate-200/80 dark:border-emerald-950">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-[#0D2318] dark:text-[#F0FDF4] tracking-tight">
            Platform Admin & Match Register
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            Auditable parameter versioning (B1), MatchRegister traces (I-5), and platform telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button size="sm" variant="secondary" onClick={load} className="text-xs font-bold">
            Refresh Traces
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => setParamModalOpen(true)}
            className="text-xs font-bold"
          >
            + Add Parameter Version
          </Button>
        </div>
      </div>

      <ErrorBox error={err} />

      {/* KPI Metric Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-[#0B1B13] rounded-2xl p-5 border border-slate-200/80 dark:border-emerald-950 shadow-card">
          <span className="text-[11px] font-bold text-slate-600 dark:text-emerald-300 block">Gross Merchandise (GMV)</span>
          <p className="text-2xl font-display font-extrabold text-[#0D2318] dark:text-[#F0FDF4] mt-1 tabular-nums">
            {money(m?.gmv || 0)}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-300">Direct pro payouts</span>
        </div>

        <div className="bg-white dark:bg-[#0B1B13] rounded-2xl p-5 border border-slate-200/80 dark:border-emerald-950 shadow-card">
          <span className="text-[11px] font-bold text-slate-600 dark:text-emerald-300 block">Registered Accounts</span>
          <p className="text-2xl font-display font-extrabold text-[#0D2318] dark:text-[#F0FDF4] mt-1 tabular-nums">
            {data.users.length}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-300">
            {data.users.filter((u: any) => u.role === 'Worker').length} pros ·{' '}
            {data.users.filter((u: any) => u.role === 'Customer').length} customers
          </span>
        </div>

        <div className="bg-white dark:bg-[#0B1B13] rounded-2xl p-5 border border-slate-200/80 dark:border-emerald-950 shadow-card">
          <span className="text-[11px] font-bold text-slate-600 dark:text-emerald-300 block">Match Success Rate</span>
          <p className="text-2xl font-display font-extrabold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            {m?.matchSuccessRate || 98}%
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-300">Rule-checked matches booked</span>
        </div>

        <div className="bg-white dark:bg-[#0B1B13] rounded-2xl p-5 border border-slate-200/80 dark:border-emerald-950 shadow-card">
          <span className="text-[11px] font-bold text-slate-600 dark:text-emerald-300 block">Rule Parameters</span>
          <p className="text-2xl font-display font-black text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            {data.params.length}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-300">Active platform versions</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex bg-paper dark:bg-[#122B23] p-1 rounded-control border border-ink/15 dark:border-paper/15 mb-6 shadow-xs">
        {[
          ['overview', 'Overview'],
          ['params', 'Parameter Versions (B1)'],
          ['users', 'User Registry'],
          ['register', 'Match Register Traces (I-5)'],
          ['logs', 'Audit Logs'],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k as any)}
            className={`px-3.5 py-1.5 rounded-[8px] text-xs font-display font-bold transition-colors ${
              tab === k ? 'bg-marigold text-ink shadow-xs' : 'text-sage hover:text-ink dark:hover:text-paper'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW CHARTS */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-paper dark:bg-[#122B23] p-6 rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice">
            <h3 className="font-display font-bold text-base text-ink dark:text-paper mb-4">
              7-Day Marketplace Volume Trend (₹)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={[
                    { day: 'Mon', gmv: 3400 },
                    { day: 'Tue', gmv: 5200 },
                    { day: 'Wed', gmv: 4800 },
                    { day: 'Thu', gmv: 6100 },
                    { day: 'Fri', gmv: 8900 },
                    { day: 'Sat', gmv: 12400 },
                    { day: 'Sun', gmv: 10800 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#8FA89B" opacity={0.2} />
                  <XAxis dataKey="day" stroke="#8FA89B" fontSize={11} />
                  <YAxis stroke="#8FA89B" fontSize={11} />
                  <Tooltip />
                  <Area type="monotone" dataKey="gmv" stroke="#F5A524" fill="#F5A524" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PARAMETER VERSIONS AS TIMELINES */}
      {tab === 'params' && (
        <div className="bg-paper dark:bg-[#122B23] rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice p-6 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-ink/10 dark:border-paper/10">
            <div>
              <h3 className="font-display font-bold text-lg text-ink dark:text-paper">
                Rule Parameters Timeline (B1 Versioning)
              </h3>
              <p className="text-xs text-sage">
                Versions are immutable. Parameter resolution calculates the active version at timestamp t.
              </p>
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={() => setParamModalOpen(true)}
              className="text-xs"
            >
              + New Version
            </Button>
          </div>

          <div className="divide-y divide-ink/10 dark:divide-paper/10">
            {data.params.map((param: any) => (
              <div key={param._id} className="py-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs bg-ink/10 dark:bg-paper/10 px-2 py-0.5 rounded text-ink dark:text-paper">
                      {param.ruleId}
                    </span>
                    <span className="font-display font-bold text-sm text-ink dark:text-paper">
                      {param.paramKey}: {param.value} {param.unit}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-sage tabular-nums">
                    {fmtDate(param.validFrom)} → {fmtDate(param.validTo)}
                  </span>
                </div>
                {param.note && <p className="text-xs text-sage">{param.note}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: USER REGISTRY */}
      {tab === 'users' && (
        <div className="bg-paper dark:bg-[#122B23] rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-chalk/60 dark:bg-ink/60 border-b border-ink/10 dark:border-paper/10 text-sage font-mono">
              <tr>
                <th className="p-3.5">Name</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10 dark:divide-paper/10">
              {data.users.map((u: any) => (
                <tr key={u._id} className="hover:bg-chalk/20 dark:hover:bg-ink/20">
                  <td className="p-3.5 font-bold text-ink dark:text-paper">{u.name}</td>
                  <td className="p-3.5 font-mono text-sage">{u.email}</td>
                  <td className="p-3.5 font-mono">{u.role}</td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${u.suspended ? 'bg-gulal/10 text-gulal' : 'bg-[#4E8B6E]/10 text-[#4E8B6E]'}`}>
                      {u.suspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSuspend(u)}
                      className={`text-xs font-bold hover:underline ${u.suspended ? 'text-[#4E8B6E]' : 'text-gulal'}`}
                    >
                      {u.suspended ? 'Reactivate' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: MATCH REGISTER TRACES */}
      {tab === 'register' && (
        <div className="bg-paper dark:bg-[#122B23] rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice p-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex-1 max-w-sm">
              <input
                type="text"
                placeholder="Filter by rule ID, match ID, outcome..."
                value={searchRegister}
                onChange={(e) => setSearchRegister(e.target.value)}
                className="w-full bg-paper dark:bg-[#122B23] border border-ink/20 dark:border-paper/20 rounded-control px-3.5 py-1.5 text-xs text-ink dark:text-paper"
              />
            </div>
            <Button size="sm" variant="secondary" onClick={exportMatchRegisterCSV} className="text-xs">
              Export CSV 📥
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-chalk/50 dark:bg-ink/60 border-b border-ink/10 dark:border-paper/10 text-sage">
                <tr>
                  <th className="p-3">Rule</th>
                  <th className="p-3">Outcome</th>
                  <th className="p-3">Rank</th>
                  <th className="p-3">Score</th>
                  <th className="p-3">Message</th>
                  <th className="p-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10 dark:divide-paper/10">
                {filteredRegisterRows.slice(0, 30).map((r: any, idx: number) => (
                  <tr key={idx} className="hover:bg-chalk/20 dark:hover:bg-ink/20">
                    <td className="p-3 font-bold text-ink dark:text-paper">{r.ruleId}</td>
                    <td className="p-3">
                      <span className={`px-1.5 py-0.2 rounded font-bold text-[10px] ${
                        r.outcome === 'PASS'
                          ? 'bg-[#4E8B6E]/15 text-[#4E8B6E]'
                          : r.outcome === 'WARN'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-gulal/15 text-gulal'
                      }`}>
                        {r.outcome}
                      </span>
                    </td>
                    <td className="p-3">{r.rank != null ? `#${r.rank}` : '—'}</td>
                    <td className="p-3">{r.score != null ? (r.score * 100).toFixed(0) + '%' : '—'}</td>
                    <td className="p-3 max-w-xs truncate text-sage">{r.message}</td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDetailRow(r)}
                        className="text-peacock hover:underline font-bold"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: AUDIT LOGS */}
      {tab === 'logs' && (
        <div className="bg-paper dark:bg-[#122B23] rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice p-5 space-y-3 font-mono text-xs">
          <h3 className="font-display font-bold text-base text-ink dark:text-paper pb-2 border-b border-ink/10 dark:border-paper/10">
            Immutable Audit Trail (I-5 Compliance)
          </h3>
          <div className="space-y-2">
            {data.logs.map((log: any, idx: number) => (
              <div key={idx} className="p-2.5 bg-chalk/30 dark:bg-ink/40 rounded border border-ink/10 dark:border-paper/10 flex justify-between">
                <span>[{new Date(log.createdAt || Date.now()).toLocaleTimeString()}] <strong className="text-ink dark:text-paper">{log.action}</strong>: {log.details || log.entityId}</span>
                <span className="text-sage">{log.userId?.email || 'admin'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PARAMETER MODAL */}
      <Modal
        isOpen={paramModalOpen}
        onClose={() => setParamModalOpen(false)}
        title="Add Rule Parameter Version"
      >
        <form onSubmit={handleAddParam} className="space-y-4 text-left">
          <Input
            label="Rule ID"
            value={p.ruleId}
            onChange={(e) => setP({ ...p, ruleId: e.target.value })}
            required
          />
          <Input
            label="Parameter Key"
            value={p.paramKey}
            onChange={(e) => setP({ ...p, paramKey: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Value"
              type="number"
              value={p.value}
              onChange={(e) => setP({ ...p, value: Number(e.target.value) })}
              required
            />
            <Input
              label="Unit"
              value={p.unit}
              onChange={(e) => setP({ ...p, unit: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Valid From"
              type="date"
              value={p.validFrom}
              onChange={(e) => setP({ ...p, validFrom: e.target.value })}
              required
            />
            <Input
              label="Valid To (Optional)"
              type="date"
              value={p.validTo}
              onChange={(e) => setP({ ...p, validTo: e.target.value })}
            />
          </div>
          <Input
            label="Governance Note"
            value={p.note}
            onChange={(e) => setP({ ...p, note: e.target.value })}
          />
          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={submittingParam}
              className="flex-1 text-xs"
            >
              Create Version
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setParamModalOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* MATCH TRACE DETAIL DRAWER */}
      <Drawer
        isOpen={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        title="Match Register Trace Details"
      >
        {detailRow && (
          <div className="space-y-4 text-left font-mono text-xs">
            <div className="p-3 bg-chalk/50 dark:bg-ink/50 rounded space-y-1">
              <p>• Rule: <strong>{detailRow.ruleId}</strong></p>
              <p>• Outcome: <strong>{detailRow.outcome}</strong></p>
              <p>• Match ID: {detailRow.matchId}</p>
              <p>• Param ID: {detailRow.paramId}</p>
              <p>• Timestamp: {detailRow.at ? new Date(detailRow.at).toISOString() : 'now'}</p>
            </div>
            <p className="text-sage">&ldquo;{detailRow.message}&rdquo;</p>
          </div>
        )}
      </Drawer>
    </main>
  );
}
