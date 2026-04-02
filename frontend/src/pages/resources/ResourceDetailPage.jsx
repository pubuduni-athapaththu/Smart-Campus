import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useResource } from '../../hooks/useResources';
import resourceService from '../../services/resourceService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/resources/StatusBadge';
import TypeBadge from '../../components/resources/TypeBadge';
import { TYPE_META } from '../../utils/constants';
import Spinner from '../../components/common/Spinner';
import AlertBox from '../../components/common/AlertBox';

function Detail({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between items-start py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 font-medium">{label}</span>
      <span className="text-sm text-gray-800 font-semibold text-right max-w-xs">{value}</span>
    </div>
  );
}

function InfoSection({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">{title}</h3>
      {children}
    </div>
  );
}

export default function ResourceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { resource, loading, error } = useResource(id);
  const [deleting, setDeleting] = useState(false);
  const [delErr,   setDelErr]   = useState('');

  const handleDelete = async () => {
    if (!window.confirm(`Decommission "${resource.name}"? This cannot be undone.`)) return;
    setDeleting(true); setDelErr('');
    try { await resourceService.delete(id); navigate('/resources', {replace:true}); }
    catch(e) { setDelErr(e.message); setDeleting(false); }
  };

  if (loading) return <div className="p-8"><Spinner center /></div>;
  if (error)   return <div className="p-8"><AlertBox type="error" message={error} /><Link to="/resources" className="text-indigo-600 hover:underline text-sm">← Back</Link></div>;
  if (!resource) return null;

  const { name, type, building, floorInfo, location, capacity, description, status, features, imageUrl, availabilityWindows, createdByName, createdAt, updatedAt } = resource;
  const meta = TYPE_META[type] || { icon:'🏢', bg:'from-slate-100 to-gray-50' };
  const canBook = status === 'ACTIVE';
  const days = [...new Set((availabilityWindows||[]).map(w=>w.dayOfWeek))];
  const times = [...new Set((availabilityWindows||[]).map(w=>`${w.startTime}–${w.endTime}`))];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-5">
        <Link to="/resources" className="hover:text-indigo-600 transition-colors">Resources</Link>
        <span className="text-gray-300">›</span>
        <span className="text-gray-800 font-medium truncate">{name}</span>
      </nav>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left – main info */}
        <div className="lg:col-span-2 space-y-4">

          {/* Hero card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Image */}
            <div className={`h-56 bg-gradient-to-br ${meta.bg} relative`}>
              {imageUrl
                ? <img src={imageUrl} alt={name} className="w-full h-full object-cover" onError={e=>e.target.style.display='none'} />
                : <div className="flex items-center justify-center h-full text-8xl">{meta.icon}</div>
              }
              {!canBook && (
                <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center">
                  <StatusBadge status={status} size="lg" />
                </div>
              )}
            </div>

            {/* Title section */}
            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <TypeBadge type={type} />
                  <StatusBadge status={status} />
                </div>
                <div className="flex gap-2">
                  {canBook && (
                    <Link to={`/bookings/new?resourceId=${id}`}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-5 py-2 rounded-xl transition-colors shadow-sm shadow-indigo-200">
                      📅 Book Now
                    </Link>
                  )}
                  {isAdmin && (
                    <>
                      <Link to={`/admin/resources/${id}/edit`}
                        className="border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
                        ✏️ Edit
                      </Link>
                      <button onClick={handleDelete} disabled={deleting}
                        className="border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold px-4 py-2 rounded-xl transition-colors disabled:opacity-60">
                        {deleting ? '…' : '🗑 Remove'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <h1 className="text-2xl font-bold text-gray-900 mb-1">{name}</h1>
              <p className="text-sm text-gray-500">{building}{floorInfo ? ` · ${floorInfo}` : ''} · {location}</p>

              {description && (
                <p className="mt-4 text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-4">{description}</p>
              )}
              <AlertBox type="error" message={delErr} />
            </div>
          </div>

          {/* Features */}
          {features?.length > 0 && (
            <InfoSection title="Features & Amenities">
              <div className="flex flex-wrap gap-2">
                {features.map(f => (
                  <span key={f} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-100 text-xs font-semibold px-3 py-1.5 rounded-full">
                    {f.replace(/_/g,' ')}
                  </span>
                ))}
              </div>
            </InfoSection>
          )}
        </div>

        {/* Right – details sidebar */}
        <div className="space-y-4">
          <InfoSection title="Resource Details">
            <Detail label="Capacity"  value={capacity ? `${capacity} people` : null} />
            <Detail label="Building"  value={building} />
            <Detail label="Floor / Room" value={floorInfo} />
            <Detail label="Location"  value={location} />
          </InfoSection>

          <InfoSection title="Availability">
            {days.length > 0 ? (
              <>
                <p className="text-xs text-gray-500 font-medium mb-2">Available days</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {days.map(d => (
                    <span key={d} className="bg-indigo-50 text-indigo-700 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-indigo-100">
                      {d.slice(0,3)}
                    </span>
                  ))}
                </div>
                {times.length > 0 && (
                  <>
                    <p className="text-xs text-gray-500 font-medium mb-2">Time slots</p>
                    {times.map(t => (
                      <div key={t} className="text-xs bg-gray-50 text-gray-700 px-3 py-2 rounded-lg mb-1 font-mono">{t}</div>
                    ))}
                  </>
                )}
              </>
            ) : <p className="text-sm text-gray-400">No availability windows set.</p>}
          </InfoSection>

          <InfoSection title="Audit Info">
            {createdByName && <Detail label="Added by"   value={createdByName} />}
            {createdAt     && <Detail label="Created"    value={new Date(createdAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})} />}
            {updatedAt     && <Detail label="Updated"    value={new Date(updatedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})} />}
            <Detail label="ID" value={`#${id}`} />
          </InfoSection>
        </div>
      </div>
    </div>
  );
}
