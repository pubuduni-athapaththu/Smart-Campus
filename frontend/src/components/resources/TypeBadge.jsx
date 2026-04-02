import React from 'react';
import { TYPE_META } from '../../utils/constants';
export default function TypeBadge({ type }) {
  const c = TYPE_META[type] || { icon:'🏢', label: type?.replace(/_/g,' ') || type, badge:'bg-gray-50 text-gray-600 border-gray-200' };
  return (
    <span className={`inline-flex items-center gap-1 border rounded-full text-xs font-semibold px-2 py-0.5 ${c.badge}`}>
      {c.icon} {c.label}
    </span>
  );
}
