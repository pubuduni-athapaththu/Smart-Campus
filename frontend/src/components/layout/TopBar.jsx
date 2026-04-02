import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const TITLES = {
  '/dashboard':       { title:'Dashboard',         sub:'Welcome back' },
  '/resources':       { title:'Resources',          sub:'Browse facilities' },
  '/bookings':        { title:'My Bookings',        sub:'Your reservations' },
  '/tickets':         { title:'My Tickets',         sub:'Maintenance requests' },
  '/notifications':   { title:'Notifications',      sub:'Your alerts' },
  '/settings':        { title:'Settings',           sub:'Preferences' },
  '/admin/resources': { title:'Manage Resources',   sub:'Admin panel' },
  '/admin/bookings':  { title:'All Bookings',       sub:'Admin panel' },
  '/admin/tickets':   { title:'All Tickets',        sub:'Admin panel' },
};

const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MON_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function TopBar() {
  const { user, isAdmin } = useAuth();
  const { pathname } = useLocation();
  const found = Object.entries(TITLES).find(([k]) => pathname.startsWith(k));
  const { title, sub } = found?.[1] || { title: 'Smart Campus', sub: '' };

  const now  = new Date();
  const dateStr = `${DAY_NAMES[now.getDay()]}, ${MON_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

  return (
    <header className="flex items-center justify-between bg-white border-b border-gray-100 px-6 py-3.5 shrink-0">
      <div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <p className="text-xs text-gray-400 font-medium">{dateStr}</p>
      </div>
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input type="text" placeholder="Search…"
            className="text-sm border border-gray-200 rounded-xl pl-8 pr-4 py-2 bg-gray-50 w-52 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-white transition-all" />
        </div>
        {/* Bell */}
        <button className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors">
          <span className="text-lg">🔔</span>
        </button>
        {/* Avatar */}
        {user && (
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              {(user.fullName||user.email||'U')[0].toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-gray-800 leading-tight">{user.fullName||'User'}</p>
              <p className="text-[11px] font-bold text-indigo-600 uppercase tracking-wide leading-tight">{isAdmin?'ADMIN':'USER'}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
