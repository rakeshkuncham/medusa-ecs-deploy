import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  HiHome, HiMusicalNote, HiSpeakerWave, HiCalendarDays,
  HiMegaphone, HiChartBar, HiArrowLeftOnRectangle
} from 'react-icons/hi2';

const navItems = [
  { to: '/', icon: HiHome, label: 'Dashboard' },
  { to: '/channels', icon: HiSpeakerWave, label: 'Channels' },
  { to: '/songs', icon: HiMusicalNote, label: 'Songs' },
  { to: '/timeline', icon: HiCalendarDays, label: 'Timeline' },
  { to: '/ads', icon: HiMegaphone, label: 'Ads' },
  { to: '/analytics', icon: HiChartBar, label: 'Analytics' },
];

export default function Sidebar() {
  const location = useLocation();
  const { logout, operator } = useAuth();

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-bold">
          <span className="text-indigo-500">DVANY</span>
          <span className="text-gray-400 text-sm ml-2">Operator</span>
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to || 
            (to !== '/' && location.pathname.startsWith(to));
          return (
            <NavLink
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-bold">
            {operator?.full_name?.charAt(0) || 'O'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-200 truncate">
              {operator?.full_name || 'Operator'}
            </p>
            <p className="text-xs text-gray-500 truncate">{operator?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-400 hover:text-red-400 hover:bg-red-600/10 rounded-lg transition-all"
        >
          <HiArrowLeftOnRectangle className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}