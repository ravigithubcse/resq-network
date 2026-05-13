import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
export default function LoginForm() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); const { setAuth } = useAuthStore();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? { email, password, displayName } : { email, password };
      const response = await api.post(endpoint, payload);
      setAuth(response.data.user, response.data.accessToken); navigate('/');
    } catch (err: any) { setError(err.response?.data?.error || 'Authentication failed'); }
    finally { setLoading(false); }
  };
  return (<div className="min-h-screen flex items-center justify-center px-4"><div className="max-w-md w-full bg-gray-800 p-8 rounded-xl"><h2 className="text-3xl font-bold text-center text-emerald-400">{isRegister ? 'Join ResQ' : 'Welcome Back'}</h2><form className="mt-8 space-y-6" onSubmit={handleSubmit}>{error && (<div className="bg-red-900/50 text-red-200 px-4 py-3 rounded-lg text-sm">{error}</div>)}{isRegister && (<div><label className="block text-sm text-gray-300 mb-1">Display Name</label><input type="text" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div>)}<div><label className="block text-sm text-gray-300 mb-1">Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div><div><label className="block text-sm text-gray-300 mb-1">Password</label><input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div><button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg">{loading ? 'Processing...' : isRegister ? 'Create Account' : 'Sign In'}</button></form><div className="text-center mt-4"><button onClick={() => setIsRegister(!isRegister)} className="text-emerald-400 text-sm">{isRegister ? 'Already have an account? Sign in' : 'Need an account? Register'}</button></div></div></div>);
}
