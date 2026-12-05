import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, Search, Stethoscope } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HEALTH_SERVICES } from '../../data/mockData';
import { HealthService } from '../../types';

const CATEGORIES: ('All' | HealthService['category'])[] = [
  'All',
  'Primary Care',
  'Specialty',
  'Diagnostics',
  'Preventive',
];

export const ServicesPage: React.FC = () => {
  const { setPublicPage } = useApp();
  const [categoryFilter, setCategoryFilter] = useState<'All' | HealthService['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredServices = useMemo(() => {
    return HEALTH_SERVICES.filter((srv) => {
      const matchesCat = categoryFilter === 'All' || srv.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        srv.title.toLowerCase().includes(q) ||
        srv.summary.toLowerCase().includes(q) ||
        srv.leadSpecialty.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [categoryFilter, searchQuery]);

  return (
    <div className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-teal-700">Clinical Capabilities</p>
          <h1
            className="mt-2 font-display font-bold tracking-tight text-navy-900"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', lineHeight: 1.15, textWrap: 'balance' }}
          >
            Available health services at community outreach camps.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Every camp deploys standardized clinical stations staffed by certified physicians, nurses, and trained diagnostic technicians.
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search service or specialty..."
              aria-label="Search health services"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>

        {filteredServices.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              No health services match “{searchQuery}”
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your search or selecting the All category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('All');
                setSearchQuery('');
              }}
              className="mt-4 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {filteredServices.map((srv) => (
              <article
                key={srv.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {srv.category} · {srv.leadSpecialty}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                      {srv.avgDurationMin} min avg
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-semibold text-navy-900">
                    {srv.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{srv.summary}</p>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-xs font-semibold text-slate-800">Included Procedures</p>
                    <p className="mt-1 text-xs text-slate-600">
                      {srv.procedures.join(' · ')}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Station Equipment: {srv.equipmentNote}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                    Available at Scheduled Camps
                  </span>
                  <button
                    type="button"
                    onClick={() => setPublicPage('camps')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-teal-700"
                  >
                    <span>Find Camps</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
