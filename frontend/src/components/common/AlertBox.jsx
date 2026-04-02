import React from 'react';
export default function AlertBox({ type = 'error', message }) {
  if (!message) return null;
  const cfg = {
    error:   'bg-red-50 border-red-200 text-red-700',
    success: 'bg-green-50 border-green-200 text-green-700',
    info:    'bg-blue-50 border-blue-200 text-blue-700',
    warn:    'bg-amber-50 border-amber-200 text-amber-700',
  };
  const icon = { error:'⚠️', success:'✅', info:'ℹ️', warn:'⚠️' };
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm mb-4 ${cfg[type]}`}>
      <span>{icon[type]}</span>
      <span>{message}</span>
    </div>
  );
}
