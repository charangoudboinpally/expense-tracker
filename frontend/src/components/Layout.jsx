import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ArrowRightLeft, PieChart, BarChart3, LogOut, Wifi, WifiOff, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { testConnection } from '../services/api';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [isConnected, setIsConnected] = useState(null); // null = checking

  useEffect(() => {
    const checkConnection = async () => {
      const ok = await testConnection();
      setIsConnected(ok);
    };
    checkConnection();
    const interval = setInterval(checkConnection, 15000);
    return () => clearInterval(interval);
  }, []);
  
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/dashboard/transactions', icon: ArrowRightLeft },
    { name: 'Budget', path: '/dashboard/budget', icon: PieChart },
    { name: 'Reports', path: '/dashboard/reports', icon: BarChart3 },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1e293b] border-r border-[#334155] flex flex-col">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-[#f59e0b] flex items-center gap-2">
            <span className="bg-[#f59e0b] text-slate-900 p-2 rounded-lg">PF</span>
            FinanceApp
          </h2>
        </div>
        <nav className="mt-6 px-4 flex-1">
          {/* Home Button */}
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-lg mb-4 text-slate-400 hover:bg-[#334155] hover:text-slate-200 transition-colors border border-[#334155]"
          >
            <Home size={20} />
            <span className="font-medium">Home</span>
          </Link>

          <p className="text-xs text-slate-600 uppercase tracking-widest px-4 mb-2">Menu</p>
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#f59e0b]/20 text-[#f59e0b] font-medium'
                        : 'text-slate-400 hover:bg-[#334155] hover:text-slate-200'
                    }`}
                  >
                    <Icon size={20} />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Connection Status Badge */}
        <div className="px-4 pb-2">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium ${
            isConnected === null ? 'bg-slate-700/50 text-slate-400' :
            isConnected ? 'bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/30' :
            'bg-[#f43f5e]/10 text-[#f43f5e] border border-[#f43f5e]/30'
          }`}>
            {isConnected === null ? (
              <><div className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" /> Checking...</>
            ) : isConnected ? (
              <><Wifi size={14} /> Connected</>
            ) : (
              <><WifiOff size={14} /> Disconnected</>
            )}
          </div>
          {!isConnected && isConnected !== null && (
            <p className="text-xs text-slate-500 px-4 mt-1">Start backend: npm start</p>
          )}
        </div>

        <div className="p-4 border-t border-[#334155]">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#3b82f6] flex items-center justify-center font-bold text-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email || ''}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-slate-400 hover:bg-red-500/10 hover:text-red-500"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
