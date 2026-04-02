import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import resourceService from '../../services/resourceService';
import { RESOURCE_TYPES, RESOURCE_STATUSES, DAYS, FEATURES_LIST } from '../../utils/constants';
import AlertBox from '../../components/common/AlertBox';
import Spinner from '../../components/common/Spinner';

const EMPTY = {
  name:'', type:'LAB', location:'', building:'', floorInfo:'', capacity:'',
  description:'', status:'ACTIVE', imageUrl:'',
  availabilityWindows:[{ dayOfWeek:'MONDAY', startTime:'08:00', endTime:'17:00' }],
  features:[],
};

function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 pb-2 border-b border-gray-100">{title}</h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

const inp = (err) => `w-full text-sm border ${err ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'} rounded-xl px-3 py-2.5 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all`;

export default function ResourceFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form,      setForm]      = useState(EMPTY);
  const [errors,    setErrors]    = useState({});
  const [loading,   setLoading]   = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [serverErr, setServerErr] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    resourceService.getById(id)
      .then(r => setForm({
        name: r.name, type: r.type, location: r.location, building: r.building,
        floorInfo: r.floorInfo||'', capacity: r.capacity||'', description: r.description||'',
        status: r.status, imageUrl: r.imageUrl||'',
        features: r.features||[],
        availabilityWindows: r.availabilityWindows?.length
          ? r.availabilityWindows.map(w=>({dayOfWeek:w.dayOfWeek, startTime:w.startTime?.slice(0,5)||'08:00', endTime:w.endTime?.slice(0,5)||'17:00'}))
          : [{ dayOfWeek:'MONDAY', startTime:'08:00', endTime:'17:00' }],
      }))
      .catch(e => setServerErr(e.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const toggleFeature = f => setForm(prev => ({
    ...prev, features: prev.features.includes(f) ? prev.features.filter(x=>x!==f) : [...prev.features, f]
  }));

  const addWindow = () => setForm(f => ({ ...f, availabilityWindows: [...f.availabilityWindows, {dayOfWeek:'MONDAY',startTime:'08:00',endTime:'17:00'}] }));
  const removeWindow = i => setForm(f => ({ ...f, availabilityWindows: f.availabilityWindows.filter((_,idx)=>idx!==i) }));
  const setWindow = (i, k, v) => setForm(f => {
    const ws = [...f.availabilityWindows]; ws[i] = {...ws[i],[k]:v}; return {...f,availabilityWindows:ws};
  });

  const validate = () => {
    const e = {};
    if (!form.name.trim())     e.name     = 'Name is required';
    if (!form.location.trim()) e.location = 'Location is required';
    if (!form.building.trim()) e.building = 'Building is required';
    if (form.capacity && Number(form.capacity) < 1) e.capacity = 'Must be at least 1';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true); setServerErr('');
    const payload = {
      ...form,
      capacity: form.capacity ? Number(form.capacity) : undefined,
      availabilityWindows: form.availabilityWindows.map(w => ({
        dayOfWeek: w.dayOfWeek,
        startTime: w.startTime + ':00',
        endTime:   w.endTime   + ':00',
      })),
    };
    try {
      isEdit ? await resourceService.update(id, payload) : await resourceService.create(payload);
      navigate('/resources');
    } catch(e) { setServerErr(e.message); }
    finally    { setSaving(false); }
  };

  if (loading) return <div className="p-8"><Spinner center /></div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link to="/resources" className="hover:text-indigo-600">Resources</Link>
            <span>›</span>
            <span className="text-gray-800 font-medium">{isEdit ? 'Edit Resource' : 'Add Resource'}</span>
          </nav>
          <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Resource' : 'Add New Resource'}</h1>
        </div>
      </div>

      <AlertBox type="error" message={serverErr} />

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-4">

        {/* Basic Info */}
        <Section title="Basic Information">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Resource Name" required error={errors.name}>
              <input type="text" value={form.name} onChange={set('name')} placeholder="e.g. Computer Lab B101" className={inp(errors.name)} />
            </Field>
            <Field label="Type" required>
              <select value={form.type} onChange={set('type')} className={inp()}>
                {RESOURCE_TYPES.filter(t=>t.value).map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Building" required error={errors.building}>
              <input type="text" value={form.building} onChange={set('building')} placeholder="e.g. Engineering Building" className={inp(errors.building)} />
            </Field>
            <Field label="Location" required error={errors.location}>
              <input type="text" value={form.location} onChange={set('location')} placeholder="e.g. Block B" className={inp(errors.location)} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Floor / Room">
              <input type="text" value={form.floorInfo} onChange={set('floorInfo')} placeholder="e.g. 1st Floor, Room 101" className={inp()} />
            </Field>
            <Field label="Capacity (people)" error={errors.capacity}>
              <input type="number" min={1} value={form.capacity} onChange={set('capacity')} placeholder="e.g. 40" className={inp(errors.capacity)} />
            </Field>
          </div>
          <Field label="Description">
            <textarea value={form.description} onChange={set('description')} rows={3} maxLength={2000}
              placeholder="Brief description of this resource…" className={`${inp()} resize-none`} />
            <p className="text-xs text-gray-400 text-right mt-1">{form.description.length}/2000</p>
          </Field>
          <Field label="Image URL">
            <input type="url" value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://…" className={inp()} />
          </Field>
        </Section>

        {/* Status (edit only) */}
        {isEdit && (
          <Section title="Status">
            <div className="flex flex-wrap gap-3">
              {RESOURCE_STATUSES.filter(s=>s.value).map(s => (
                <label key={s.value} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="status" value={s.value} checked={form.status===s.value} onChange={set('status')}
                    className="accent-indigo-600" />
                  <span className="text-sm font-medium text-gray-700">{s.label}</span>
                </label>
              ))}
            </div>
          </Section>
        )}

        {/* Availability Windows */}
        <Section title="Availability Windows">
          <div className="space-y-3">
            {form.availabilityWindows.map((w, i) => (
              <div key={i} className="flex gap-3 items-end bg-gray-50 rounded-xl p-3">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Day</label>
                  <select value={w.dayOfWeek} onChange={e=>setWindow(i,'dayOfWeek',e.target.value)} className={inp()}>
                    {DAYS.map(d=><option key={d} value={d}>{d.charAt(0)+d.slice(1).toLowerCase()}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">From</label>
                  <input type="time" value={w.startTime} onChange={e=>setWindow(i,'startTime',e.target.value)} className={`${inp()} w-32`} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">To</label>
                  <input type="time" value={w.endTime} onChange={e=>setWindow(i,'endTime',e.target.value)} className={`${inp()} w-32`} />
                </div>
                {form.availabilityWindows.length > 1 && (
                  <button type="button" onClick={()=>removeWindow(i)}
                    className="px-3 py-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors text-sm font-bold border border-red-200">✕</button>
                )}
              </div>
            ))}
          </div>
          <button type="button" onClick={addWindow}
            className="mt-2 text-sm text-indigo-600 border border-dashed border-indigo-300 hover:bg-indigo-50 px-4 py-2 rounded-xl w-full transition-colors font-medium">
            + Add another time slot
          </button>
        </Section>

        {/* Features */}
        <Section title="Features & Amenities">
          <div className="flex flex-wrap gap-2">
            {FEATURES_LIST.map(f => (
              <button key={f} type="button" onClick={()=>toggleFeature(f)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                  form.features.includes(f)
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                }`}>
                {f.replace(/_/g,' ')}
              </button>
            ))}
          </div>
        </Section>

        {/* Submit row */}
        <div className="flex justify-end gap-3 pt-2 pb-8">
          <Link to="/resources"
            className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
          <button type="submit" disabled={saving}
            className="px-7 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm shadow-indigo-200 disabled:opacity-60">
            {saving ? 'Saving…' : isEdit ? '✓ Save Changes' : '+ Create Resource'}
          </button>
        </div>
      </form>
    </div>
  );
}
