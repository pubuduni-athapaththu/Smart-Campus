import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import TypeBadge from './TypeBadge';
import { TYPE_META } from '../../utils/constants';

export default function ResourceCard({ resource, isAdmin, delay = 0 }) {
  const { id, name, type, building, floorInfo, capacity, description, status, features, imageUrl, availabilityWindows } = resource;
  const meta = TYPE_META[type] || { icon: '🏢', bg: 'from-slate-100 to-gray-50' };
  const days = [...new Set((availabilityWindows || []).map(w => w.dayOfWeek?.slice(0,3)))].slice(0,5);
  const canBook = status === 'ACTIVE';

  return (
    <div
      className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Image / Icon header */}
      <div className={`h-36 bg-gradient-to-br ${meta.bg} relative overflow-hidden`}>
        {imageUrl
          ? <img src={imageUrl} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={e => e.target.style.display='none'} />
          : <div className="flex items-center justify-center h-full text-5xl select-none">{meta.icon}</div>
        }
        <div className="absolute top-2.5 left-2.5"><TypeBadge type={type} /></div>
        <div className="absolute top-2.5 right-2.5"><StatusBadge status={status} /></div>
        {!canBook && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-end pb-3 justify-center">
            <span className="text-xs font-bold text-red-600 bg-white px-3 py-1 rounded-full shadow">Not Available</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">{name}</h3>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <span>📍</span>
            <span className="truncate">{building}{floorInfo ? ` • ${floorInfo}` : ''}</span>
          </div>
          {capacity && (
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
              <span>👥</span><span>Up to {capacity} people</span>
            </div>
          )}
          {days.length > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
              <span>📆</span>
              <div className="flex gap-0.5 flex-wrap">
                {days.map(d => (
                  <span key={d} className="bg-indigo-50 text-indigo-600 text-[10px] font-semibold px-1.5 py-0.5 rounded">{d}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {description && (
          <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{description}</p>
        )}

        {features?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {features.slice(0,3).map(f => (
              <span key={f} className="text-[10px] font-medium bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{f.replace(/_/g,' ')}</span>
            ))}
            {features.length > 3 && <span className="text-[10px] text-gray-400">+{features.length-3} more</span>}
          </div>
        )}

        {/* CTA buttons */}
        <div className="mt-auto pt-3 border-t border-gray-50 flex gap-2">
          <Link to={`/resources/${id}`}
            className="flex-1 text-center text-xs font-semibold text-gray-600 hover:text-indigo-600 py-2 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all">
            Details
          </Link>
          {canBook && (
            <Link to={`/bookings/new?resourceId=${id}`}
              className="flex-1 text-center text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 py-2 rounded-lg transition-colors shadow-sm shadow-indigo-200">
              Book
            </Link>
          )}
          {isAdmin && (
            <Link to={`/admin/resources/${id}/edit`}
              className="px-2.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 text-xs"
              title="Edit resource">✏️</Link>
          )}
        </div>
      </div>
    </div>
  );
}
