// Admin Resource Management table view
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useResources } from '../../hooks/useResources';
import { useResourceStats } from '../../hooks/useResources';
import resourceService from '../../services/resourceService';
import StatusBadge from '../../components/resources/StatusBadge';
import TypeBadge from '../../components/resources/TypeBadge';
import Pagination from '../../components/common/Pagination';
import AlertBox from '../../components/common/AlertBox';
import Spinner from '../../components/common/Spinner';
import { RESOURCE_TYPES, RESOURCE_STATUSES } from '../../utils/constants';

// Stat card matching the dashboard style (purple icon buttons)
function StatCard({ icon, label, value, iconBg }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value ?? '—'}</p>
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${iconBg}`}>
        {icon}
      </div>
    </div>
  );
}

export default function AdminResourcesPage() {
  const { resources, pagination, loading, error, applyFilters, goToPage, refresh } = useResources();
  const { stats } = useResourceStats();
  const [filterType,   setFilterType]   = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [keyword,      setKeyword]      = useState('');
  const [actionErr,    setActionErr]    = useState('');
  const [deletingId,   setDeletingId]   = useState(null);

  const handleFilter = () => applyFilters({ type: filterType||undefined, status: filterStatus||undefined, keyword: keyword||undefined });

  const handleStatusChange = async (id, newStatus) => {
    setActionErr('');
    try { await resourceService.updateStatus(id, newStatus); refresh(); }
    catch(e) { setActionErr(e.message); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Decommission "${name}"?`)) return;
    setDeletingId(id); setActionErr('');
    try { await resourceService.delete(id); refresh(); }
    catch(e) { setActionErr(e.message); }
    finally { setDeletingId(null); }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Resources</h1>
          <p className="text-sm text-gray-500 mt-0.5">Admin · Facilities & Assets Catalogue</p>
        </div>
        <Link to="/admin/resources/new"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm shadow-indigo-200">
          + Add Resource
        </Link>
      </div>

      {/* Stats row — mirrors dashboard cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon="🏛️" label="Total Resources"    value={stats?.totalResources}      iconBg="bg-indigo-100 text-indigo-600" />
        <StatCard icon="✅" label="Active"              value={stats?.totalActive}         iconBg="bg-green-100 text-green-600" />
        <StatCard icon="⚠️" label="Out of Service"     value={stats?.totalOutOfService}   iconBg="bg-red-100 text-red-600" />
        <StatCard icon="🔧" label="Under Maintenance"  value={stats?.totalUnderMaintenance} iconBg="bg-amber-100 text-amber-600" />
      </div>

      {/* Type breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon="🏛️" label="Lecture Halls" value={stats?.lectureHalls}  iconBg="bg-violet-100 text-violet-600" />
        <StatCard icon="🔬" label="Labs"          value={stats?.labs}          iconBg="bg-blue-100 text-blue-600" />
        <StatCard icon="🤝" label="Meeting Rooms" value={stats?.meetingRooms}  iconBg="bg-teal-100 text-teal-600" />
        <StatCard icon="🎥" label="Equipment"     value={stats?.equipment}     iconBg="bg-amber-100 text-amber-600" />
      </div>

      {/* Filters bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-48">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Search</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input type="text" value={keyword} onChange={e=>setKeyword(e.target.value)} placeholder="Name…"
                className="w-full text-sm border border-gray-200 rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
          </div>
          <div className="min-w-40">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Type</label>
            <select value={filterType} onChange={e=>setFilterType(e.target.value)} className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300">
              {RESOURCE_TYPES.map(t=><option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className="min-w-36">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Status</label>
            <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300">
              {RESOURCE_STATUSES.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <button onClick={handleFilter} className="bg-indigo-600 text-white text-sm font-bold px-5 py-2 rounded-xl hover:bg-indigo-700 transition-colors">Search</button>
          <button onClick={()=>{setKeyword('');setFilterType('');setFilterStatus('');applyFilters({});}} className="text-sm text-gray-500 border border-gray-200 px-3 py-2 rounded-xl hover:bg-gray-50">Reset</button>
        </div>
      </div>

      <AlertBox type="error" message={error || actionErr} />

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? <div className="p-12"><Spinner center /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wider px-5 py-3.5">Resource</th>
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wider px-4 py-3.5">Type</th>
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wider px-4 py-3.5">Location</th>
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wider px-4 py-3.5">Capacity</th>
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wider px-4 py-3.5">Status</th>
                  <th className="text-right text-xs font-bold text-gray-500 uppercase tracking-wider px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {resources.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-16 text-center text-gray-400">No resources found.</td></tr>
                ) : resources.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-gray-900">{r.name}</p>
                      <p className="text-xs text-gray-400">{r.building}{r.floorInfo ? ` · ${r.floorInfo}` : ''}</p>
                    </td>
                    <td className="px-4 py-3.5"><TypeBadge type={r.type} /></td>
                    <td className="px-4 py-3.5 text-gray-600">{r.location}</td>
                    <td className="px-4 py-3.5 text-gray-600">{r.capacity ? `${r.capacity}` : '—'}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={r.status}
                        onChange={e => handleStatusChange(r.id, e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300">
                        <option value="ACTIVE">Active</option>
                        <option value="OUT_OF_SERVICE">Out of Service</option>
                        <option value="UNDER_MAINTENANCE">Maintenance</option>
                        <option value="DECOMMISSIONED">Decommissioned</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/resources/${r.id}`} className="text-xs text-gray-500 hover:text-indigo-600 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors border border-gray-200">View</Link>
                        <Link to={`/admin/resources/${r.id}/edit`} className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors border border-indigo-200">Edit</Link>
                        <button onClick={() => handleDelete(r.id, r.name)} disabled={deletingId===r.id}
                          className="text-xs text-red-600 hover:text-red-800 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors border border-red-200 disabled:opacity-50">
                          {deletingId===r.id ? '…' : 'Remove'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && <div className="px-5 pb-4"><Pagination pagination={pagination} onPageChange={goToPage} /></div>}
      </div>
    </div>
  );
}
