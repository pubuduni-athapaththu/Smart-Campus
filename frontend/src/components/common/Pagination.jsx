import React from 'react';
export default function Pagination({ pagination, onPageChange }) {
  const { page, totalPages, totalElements, size } = pagination;
  if (totalPages <= 1) return null;
  const from = page * size + 1;
  const to   = Math.min((page + 1) * size, totalElements);
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7) return i;
    if (page <= 3) return i;
    if (page >= totalPages - 4) return totalPages - 7 + i;
    return page - 3 + i;
  });
  return (
    <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
      <p className="text-sm text-gray-500">
        Showing <span className="font-semibold text-gray-700">{from}–{to}</span> of <span className="font-semibold text-gray-700">{totalElements}</span> resources
      </p>
      <div className="flex gap-1">
        <button disabled={page===0} onClick={() => onPageChange(page-1)}
          className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors font-medium text-gray-600">
          ← Prev
        </button>
        {pages.map(i => (
          <button key={i} onClick={() => onPageChange(i)}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors border ${
              i===page ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>
            {i+1}
          </button>
        ))}
        <button disabled={page>=totalPages-1} onClick={() => onPageChange(page+1)}
          className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors font-medium text-gray-600">
          Next →
        </button>
      </div>
    </div>
  );
}
