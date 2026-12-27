import { PIPELINE_STAGES, type Lead } from '../types';
import { formatINR } from '../utils/format';

interface AnalyticsViewProps {
  leads: Lead[];
}

export function AnalyticsView({ leads }: AnalyticsViewProps) {
  const stageStats = PIPELINE_STAGES.map((stage) => {
    const items = leads.filter((l) => l.stage === stage);
    return {
      stage,
      count: items.length,
      value: items.reduce((s, l) => s + l.dealValue, 0),
    };
  });
  const maxStageValue = Math.max(1, ...stageStats.map((s) => s.value));

  const callActivities = leads.flatMap((l) =>
    l.activities.filter((a) => a.type === 'call_in' || a.type === 'call_out')
  );
  const outcomes = [
    {
      label: 'Connected',
      count: callActivities.filter((c) => c.outcome === 'Connected').length,
      color: 'bg-emerald-500',
    },
    {
      label: 'No answer',
      count: callActivities.filter((c) => c.outcome === 'No answer').length,
      color: 'bg-amber-500',
    },
    {
      label: 'Missed',
      count: callActivities.filter((c) => c.outcome === 'Missed').length,
      color: 'bg-rose-500',
    },
  ];
  const totalCalls = Math.max(1, callActivities.length);

  const sourceMap = new Map<string, { leads: number; value: number; won: number }>();
  for (const lead of leads) {
    const src = lead.attribution.source || 'Unknown';
    const prev = sourceMap.get(src) ?? { leads: 0, value: 0, won: 0 };
    prev.leads += 1;
    prev.value += lead.dealValue;
    if (lead.stage === 'Won') prev.won += 1;
    sourceMap.set(src, prev);
  }
  const sourceRows = Array.from(sourceMap.entries()).sort((a, b) => b[1].value - a[1].value);

  const totalCollected = leads.reduce((s, l) => s + l.paidAmount, 0);
  const totalDue = leads.reduce((s, l) => s + l.dueAmount, 0);
  const totalQuote = leads.reduce((s, l) => s + (l.quoteAmount ?? 0), 0);

  return (
    <div className="space-y-5">
      {/* Revenue Recovery Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4">
          <div className="text-xs text-slate-400">Total Quoted</div>
          <div className="mt-1.5 text-2xl font-bold text-white tabular-nums">
            {formatINR(totalQuote)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4">
          <div className="text-xs text-slate-400">Collected Revenue</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-400 tabular-nums">
            {formatINR(totalCollected)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4">
          <div className="text-xs text-slate-400">Pending Dues</div>
          <div className="mt-1.5 text-2xl font-bold text-amber-400 tabular-nums">
            {formatINR(totalDue)}
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        {/* Pipeline Value Funnel (SVG) */}
        <section className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-5">
          <h3 className="mb-4 text-sm font-semibold text-white">Pipeline Value by Stage</h3>
          <div className="space-y-3">
            {stageStats.map(({ stage, count, value }) => {
              const pct = Math.max(value > 0 ? 4 : 0, Math.round((value / maxStageValue) * 100));
              return (
                <div key={stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">
                      {stage} <span className="text-slate-500">({count})</span>
                    </span>
                    <span className="font-mono text-sky-300 tabular-nums">{formatINR(value)}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-900">
                    <div
                      className={`h-full rounded-full transition-all ${
                        stage === 'Won'
                          ? 'bg-emerald-500'
                          : stage === 'Lost'
                            ? 'bg-rose-500'
                            : 'bg-gradient-to-r from-blue-600 to-sky-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Call Outcome Breakdown */}
        <section className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-5 space-y-5">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-white">Call Outcome Breakdown</h3>
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-900">
              {outcomes.map((o) => {
                const widthPct = (o.count / totalCalls) * 100;
                return widthPct > 0 ? (
                  <div
                    key={o.label}
                    className={`${o.color} h-full transition-all`}
                    style={{ width: `${widthPct}%` }}
                    title={`${o.label}: ${o.count}`}
                  />
                ) : null;
              })}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {outcomes.map((o) => (
                <div
                  key={o.label}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-center"
                >
                  <div className="text-lg font-bold text-white tabular-nums">{o.count}</div>
                  <div className="text-[11px] text-slate-400">{o.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Lead Attribution Performance Table */}
          <div>
            <h3 className="mb-2.5 text-sm font-semibold text-white">Source Attribution</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500">
                    <th className="py-2 font-medium">Source</th>
                    <th className="py-2 text-right font-medium">Leads</th>
                    <th className="py-2 text-right font-medium">Won</th>
                    <th className="py-2 text-right font-medium">Pipeline Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {sourceRows.map(([src, stats]) => (
                    <tr key={src} className="text-slate-300">
                      <td className="py-2 pr-2">{src}</td>
                      <td className="py-2 text-right tabular-nums">{stats.leads}</td>
                      <td className="py-2 text-right tabular-nums text-emerald-400">{stats.won}</td>
                      <td className="py-2 text-right tabular-nums text-sky-300">
                        {formatINR(stats.value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
