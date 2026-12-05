import React, { useState } from 'react';

interface MonthlyDatum {
  month: string;
  patients: number;
  camps: number;
  followUps: number;
}

export const MonthlyTrendBarChart: React.FC<{ data: MonthlyDatum[] }> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.patients), 100);
  const chartHeight = 190;

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
        <span>Monthly Patient Screenings & Follow-Ups</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-navy-900" />
            <span>Patients Screened</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-teal-600" />
            <span>Follow-ups</span>
          </span>
        </div>
      </div>

      <div className="relative h-56 w-full pt-6">
        <div className="flex h-full items-end justify-between gap-3 border-b border-slate-200 pb-6">
          {data.map((item, idx) => {
            const pHeight = Math.round((item.patients / maxVal) * (chartHeight - 36));
            const fHeight = Math.round((item.followUps / maxVal) * (chartHeight - 36));
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={item.month}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative flex flex-1 flex-col items-center justify-end h-full group cursor-pointer"
              >
                {isHovered && (
                  <div className="absolute -top-2 z-10 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-700 shadow-sm tabular-nums">
                    <div className="font-semibold text-slate-900">{item.month} 2026</div>
                    <div>
                      {item.patients} patients · {item.followUps} follow-ups · {item.camps} camps
                    </div>
                  </div>
                )}

                <div className="flex items-end gap-1.5">
                  <div
                    style={{ height: `${Math.max(pHeight, 10)}px` }}
                    className={`w-5 sm:w-7 rounded-t-sm transition-colors duration-150 ${
                      isHovered ? 'bg-navy-700' : 'bg-navy-900'
                    }`}
                    aria-label={`${item.month} patients: ${item.patients}`}
                  />
                  <div
                    style={{ height: `${Math.max(fHeight, 8)}px` }}
                    className={`w-3 sm:w-4 rounded-t-sm transition-colors duration-150 ${
                      isHovered ? 'bg-teal-500' : 'bg-teal-600'
                    }`}
                    aria-label={`${item.month} follow-ups: ${item.followUps}`}
                  />
                </div>

                <span className="absolute -bottom-6 text-xs font-medium text-slate-600">
                  {item.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface BreakdownItem {
  label: string;
  count: number;
  share: number;
}

export const SpecialtyDistributionChart: React.FC<{ data: BreakdownItem[] }> = ({ data }) => {
  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.label} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-800">{item.label}</span>
            <span className="font-mono text-slate-600 tabular-nums">
              {item.count} ({item.share}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
            <div
              className="h-full rounded-sm bg-teal-600 transition-all duration-300"
              style={{ width: `${item.share}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const CampOutcomeDonutChart: React.FC<{
  segments: { label: string; value: number; color: string }[];
}> = ({ segments }) => {
  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  let cumulative = 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          {segments.map((seg) => {
            const fraction = seg.value / total;
            const dashArray = `${fraction * circumference} ${circumference}`;
            const dashOffset = -cumulative * circumference;
            cumulative += fraction;
            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
            {total}
          </span>
          <span className="text-[11px] text-slate-500">Total Cases</span>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 w-full">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-slate-700">{seg.label}</span>
            </div>
            <span className="font-mono font-medium text-slate-900 tabular-nums">
              {seg.value} ({Math.round((seg.value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
