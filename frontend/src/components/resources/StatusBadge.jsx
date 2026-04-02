import React from 'react';
import { STATUS_META } from '../../utils/constants';
export default function StatusBadge({ status, size = 'sm' }) {
  const c = STATUS_META[status] || STATUS_META.ACTIVE;
  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full font-semibold ${c.bg} ${c.text} ${size==='lg'?'text-sm px-3 py-1':'text-xs px-2 py-0.5'}`}>
      <span className={`rounded-full shrink-0 ${c.dot} ${size==='lg'?'w-2 h-2':'w-1.5 h-1.5'}`}/>
      {c.label}
    </span>
  );
}
