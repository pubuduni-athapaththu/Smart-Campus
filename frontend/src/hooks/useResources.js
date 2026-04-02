import { useState, useEffect, useCallback } from 'react';
import resourceService from '../services/resourceService';

export function useResources(initialFilters = {}) {
  const [resources,  setResources]  = useState([]);
  const [pagination, setPagination] = useState({ page: 0, size: 12, totalElements: 0, totalPages: 0 });
  const [filters,    setFilters]    = useState(initialFilters);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);

  const fetch = useCallback(async (overrides = {}) => {
    setLoading(true); setError(null);
    try {
      const params = { ...filters, page: pagination.page, size: pagination.size, ...overrides };
      const data = await resourceService.getAll(params);
      setResources(data.content);
      setPagination(p => ({ ...p, totalElements: data.totalElements, totalPages: data.totalPages, page: data.page }));
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }, [filters, pagination.page]);

  useEffect(() => { fetch(); }, [filters]); // eslint-disable-line

  const applyFilters = f => { setFilters(f); setPagination(p => ({ ...p, page: 0 })); };
  const goToPage = p => { setPagination(prev => ({ ...prev, page: p })); fetch({ page: p }); };

  return { resources, pagination, loading, error, filters, applyFilters, goToPage, refresh: fetch };
}

export function useResource(id) {
  const [resource, setResource] = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  useEffect(() => {
    if (!id) return;
    setLoading(true); setError(null);
    resourceService.getById(id).then(setResource).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [id]);
  return { resource, loading, error };
}

export function useResourceStats() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    resourceService.getStats().then(setStats).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return { stats, loading };
}
