import React from 'react';
export default function EmptyState({ icon='🏫', title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-700 mb-1">{title}</h3>
      {message && <p className="text-sm text-gray-400 max-w-xs mb-4">{message}</p>}
      {action}
    </div>
  );
}
