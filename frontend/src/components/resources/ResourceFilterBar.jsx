import React, { useState } from 'react';
import { RESOURCE_TYPES, RESOURCE_STATUSES, DAYS } from '../../utils/constants';

export default function ResourceFilterBar({ onFilter, initialFilters = {} }) {
  const [keyword,     setKeyword]     = useState(initialFilters.keyword     || '');
  const [type,        setType]        = useState(initialFilters.type        || '');
  const [status,      setStatus]      = useState(initialFilters.status      || '');
  const [building,    setBuilding]    = useState(initialFilters.building    || '');
  const [minCapacity, setMinCapacity] = useState(initialFilters.minCapacity || '');
  const [showMore,    setShowMore]    = useState(false);

  const handleSearch = e => {
    e.preventDefault();
    onFilter({ keyword, type, status, building, minCapacity: minCapacity || undefined });
  };
  const handleReset = () => {
    setKeyword(''); setType(''); setStatus(''); setBuilding(''); setMinCapacity('');
    onFilter({});
  };

  const selClass = "w-full text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all";
  const inpClass = "w-full text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all";

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5">
      {/* Row 1 */}
      <div className="flex flex-wrap gap-3 items-end">
        {/* Search keyword */}
        <div className="flex-1 min-w-52">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Search Resources</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input type="text" value={keyword} onChange={e => setKeyword(e.target.value)}
              placeholder="Name, description…" className={`${inpClass} pl-8`} />
          </div>
        </div>

        {/* Type */}
        <div className="min-w-40">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Type</label>
          <select value={type} onChange={e => setType(e.target.value)} className={selClass}>
            {RESOURCE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        {/* Status */}
        <div className="min-w-36">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Status</label>
          <select value={status} onChange={e => setStatus(e.target.value)} className={selClass}>
            {RESOURCE_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {/* More filters toggle */}
        <button type="button" onClick={() => setShowMore(v => !v)}
          className="text-sm text-indigo-600 border border-indigo-200 px-3 py-2 rounded-xl hover:bg-indigo-50 transition-colors font-medium">
          {showMore ? '▲ Less' : '▼ Filters'}
        </button>

        {/* Search */}
        <button type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-colors shadow-sm shadow-indigo-200">
          Search
        </button>
        <button type="button" onClick={handleReset}
          className="text-sm text-gray-500 border border-gray-200 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors">
          Reset
        </button>
      </div>

      {/* Row 2 – Advanced */}
      {showMore && (
        <div className="flex flex-wrap gap-3 items-end mt-3 pt-3 border-t border-gray-100">
          <div className="min-w-44">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Building</label>
            <input type="text" value={building} onChange={e => setBuilding(e.target.value)}
              placeholder="e.g. Engineering Block" className={inpClass} />
          </div>
          <div className="min-w-36">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Min Capacity</label>
            <input type="number" min={1} value={minCapacity} onChange={e => setMinCapacity(e.target.value)}
              placeholder="e.g. 30" className={inpClass} />
          </div>
        </div>
      )}
    </form>
  );
}
