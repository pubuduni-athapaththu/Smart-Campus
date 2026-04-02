import React from 'react';
export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="h-36 shimmer-bg" />
      <div className="p-4 space-y-3">
        <div className="h-4 shimmer-bg rounded w-3/4" />
        <div className="h-3 shimmer-bg rounded w-1/2" />
        <div className="h-3 shimmer-bg rounded w-2/3" />
        <div className="flex gap-1 pt-1">
          <div className="h-5 shimmer-bg rounded-full w-16" />
          <div className="h-5 shimmer-bg rounded-full w-12" />
        </div>
        <div className="pt-2 flex gap-2">
          <div className="flex-1 h-8 shimmer-bg rounded-lg" />
          <div className="flex-1 h-8 shimmer-bg rounded-lg" />
        </div>
      </div>
    </div>
  );
}
