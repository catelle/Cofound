import { Outlet, Link, useNavigate, useLocation } from 'react-router';
import { useEffect } from 'react';
import { Shield, LogOut, Users, Heart, MessageSquare, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  useEffect(() => {
    console.log('AdminLayout - user role:', user?.role);
    if (user && user.role !== 'admin') {
      console.log('Not admin, redirecting to dashboard');
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/auth/login', { replace: true });
  };

  if (!user) {
    return <div className="p-8 text-gray-400">Loading...</div>;
  }

  if (user.role !== 'admin') {
    return null;
  }

  return (
    <div className="h-screen bg-gray-950 text-white flex flex-col">
      <header className="bg-gray-900 border-b border-gray-800 px-8 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-lg">Admin Panel</div>
              <div className="text-xs text-gray-400">Platform Management</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-900/40 hover:bg-red-900/60 text-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </div>
        <nav className="flex gap-2">
          <Link
            to="/admin"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              location.pathname === '/admin'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <Users className="w-4 h-4" />
            Users
          </Link>
          <Link
            to="/admin/matches"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              location.pathname === '/admin/matches'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <Heart className="w-4 h-4" />
            Matches
          </Link>
          <Link
            to="/admin/teams"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              location.pathname === '/admin/teams'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Teams
          </Link>
          <Link
            to="/admin/messages"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              location.pathname === '/admin/messages'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Messages
          </Link>
        </nav>
      </header>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
