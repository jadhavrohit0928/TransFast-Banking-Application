import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
 
const navItems = [
  { to:'/dashboard',    icon:'🏠', label:'Dashboard' },
  { to:'/transfer',     icon:'💸', label:'Transfer Funds' },
  { to:'/transactions', icon:'📋', label:'Transactions' },
  { to:'/beneficiary',  icon:'👥', label:'Beneficiaries' },   // NEW
  { to:'/kyc',          icon:'🪪', label:'KYC Verification' }, // NEW
  { to:'/support',      icon:'🎟️', label:'Support & Tickets' }, // NEW
  { to:'/profile',      icon:'👤', label:'My Profile' },
];
 
export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex flex-col h-full bg-bank-blue text-white">
      <div className="flex items-center gap-3 p-6 border-b border-blue-700">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl">🏦</div>
        <div><p className="font-bold text-lg leading-none">NexaBank</p>
             <p className="text-blue-300 text-xs">Digital Banking</p></div>
      </div>
      <div className="px-4 py-4 border-b border-blue-700">
        <div className="bg-blue-700/50 rounded-xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-bank-accent flex items-center justify-center font-bold text-sm">
            {user?.firstName?.[0]}{user?.lastName?.[0]}</div>
          <div className="overflow-hidden">
            <p className="font-semibold text-sm truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-blue-300 text-xs truncate">{user?.email}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon, label }) => (
          <NavLink key={to} to={to} onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-bank-accent text-white shadow-lg'
                  : 'text-blue-200 hover:bg-blue-700/50 hover:text-white'}`}>
            <span className="text-lg">{icon}</span>{label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-blue-700">
        <button onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-blue-200 hover:bg-red-600/20 hover:text-red-300 transition-all">
          <span className="text-lg">🚪</span> Sign Out
        </button>
      </div>
    </div>
  );
}
