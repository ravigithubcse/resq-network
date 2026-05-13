import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  return (<div className="min-h-screen bg-gray-900"><nav className="bg-gray-800 border-b border-gray-700"><div className="max-w-7xl mx-auto px-4"><div className="flex items-center justify-between h-16"><Link to="/" className="text-xl font-bold text-emerald-400">ResQ Network</Link><div className="flex items-center gap-4">{user ? (<><span className="text-sm text-gray-400">{user.displayName}</span><button onClick={logout} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm">Logout</button></>) : (<Link to="/login" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md text-sm">Login</Link>)}</div></div></div></nav><main>{children}</main></div>);
}
