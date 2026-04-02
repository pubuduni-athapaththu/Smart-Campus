import React from 'react';
export default function Spinner({ size = 'md', center = false }) {
  const s = size === 'lg' ? 'h-10 w-10' : size === 'sm' ? 'h-5 w-5' : 'h-7 w-7';
  return (
    <div className={center ? 'flex justify-center items-center py-20' : ''}>
      <div className={`${s} animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600`} />
    </div>
  );
}
