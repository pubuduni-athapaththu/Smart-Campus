import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useResources } from '../../hooks/useResources';
import ResourceCard from '../../components/resources/ResourceCard';
import ResourceFilterBar from '../../components/resources/ResourceFilterBar';
import Pagination from '../../components/common/Pagination';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import AlertBox from '../../components/common/AlertBox';
import SkeletonCard from '../../components/common/SkeletonCard';

export default function ResourceListPage() {
  const { isAdmin } = useAuth();
  const { resources, pagination, loading, error, applyFilters, goToPage } = useResources();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resources</h1>
          <p className="text-sm text-gray-500 mt-0.5">Browse and book available campus facilities</p>
        </div>
        {isAdmin && (
          <Link to="/admin/resources/new"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm">
            + Add Resource
          </Link>
        )}
      </div>

      {/* Stats row */}
      <div className="flex flex-wrap gap-2 mb-5">
        <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm font-semibold px-4 py-1.5 rounded-full">
          {pagination.totalElements} Total Resources
        </span>
        {!loading && resources.length > 0 && (
          <span className="inline-flex items-center gap-1.5 bg-gray-50 text-gray-600 border border-gray-200 text-sm font-semibold px-4 py-1.5 rounded-full">
            Showing {resources.length}
          </span>
        )}
      </div>

      {/* Filters */}
      <ResourceFilterBar onFilter={applyFilters} />

      {/* Error */}
      <AlertBox type="error" message={error} />

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({length:8}).map((_,i) => <SkeletonCard key={i} />)}
        </div>
      ) : resources.length === 0 ? (
        <EmptyState icon="🏛️" title="No resources found"
          message="Try adjusting your search filters to find what you're looking for."
          action={<button onClick={() => applyFilters({})} className="text-sm text-indigo-600 hover:underline font-medium">Clear filters</button>} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {resources.map((r,i) => <ResourceCard key={r.id} resource={r} isAdmin={isAdmin} delay={i*40} />)}
          </div>
          <Pagination pagination={pagination} onPageChange={goToPage} />
        </>
      )}
    </div>
  );
}
