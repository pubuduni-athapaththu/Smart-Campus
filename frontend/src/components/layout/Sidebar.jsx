import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to:'/dashboard',      icon:'⊞', label:'Dashboard',      sub:'Overview'       },
  { to:'/notifications',  icon:'🔔', label:'Notifications',  sub:'Your alerts'    },
  { to:'/bookings',       icon:'📅', label:'My Bookings',    sub:'Reservations'   },
  { to:'/tickets',        icon:'🔧', label:'My Tickets',     sub:'Maintenance'    },
  { to:'/resources',      icon:'🏛️', label:'Resources',      sub:'Browse campus'  },
  { to:'/settings',       icon:'⚙️', label:'Settings',       sub:'Preferences'    },
];
const ADMIN_NAV = [
  { to:'/admin/resources', icon:'📋', label:'Manage Resources' },
  { to:'/admin/bookings',  icon:'📆', label:'All Bookings'     },
  { to:'/admin/tickets',   icon:'🛠️', label:'All Tickets'      },
];

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside style={{fontFamily:"'DM Sans',sans-serif"}}
      className={`relative flex flex-col h-screen bg-white border-r border-gray-100 transition-all duration-300 shrink-0 ${collapsed?'w-[72px]':'w-[230px]'}`}>

      {/* Brand */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
        <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm shrink-0">O</div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900 leading-tight truncate">Smart Campus</p>
            <p className="text-[10px] text-gray-400 tracking-widest uppercase leading-tight">Operations Hub</p>
          </div>
        )}
        <button onClick={()=>setCollapsed(c=>!c)}
          className="ml-auto p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 text-xs shrink-0">
          {collapsed?'›':'‹'}
        </button>
      </div>

      {!collapsed && <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 pt-4 pb-1">Main Menu</p>}

      {/* Nav */}
      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm ${
              isActive
                ? 'bg-indigo-600 text-white font-semibold shadow-sm shadow-indigo-200'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium'
            } ${collapsed?'justify-center':''}`
          }>
            <span className="text-base shrink-0">{icon}</span>
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-gray-100 p-3 space-y-1">
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl bg-gray-50 mb-2">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {(user.fullName||user.email||'U')[0].toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-gray-800 truncate">{user.fullName||'User'}</p>
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{isAdmin?'ADMIN':'USER'}</p>
            </div>
          </div>
        )}
        <button onClick={()=>{logout();navigate('/login');}}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors ${collapsed?'justify-center':''}`}>
          <span className="text-base">→</span>
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </aside>
  );
}
