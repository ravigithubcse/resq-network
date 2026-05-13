import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
export default function ResourceForm() {
  const [title, setTitle] = useState(''); const [description, setDescription] = useState(''); const [category, setCategory] = useState('food');
  const [quantity, setQuantity] = useState(1); const [latitude, setLatitude] = useState(''); const [longitude, setLongitude] = useState('');
  const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const navigate = useNavigate();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await api.post('/resources', { title, description, category, quantity, latitude: parseFloat(latitude), longitude: parseFloat(longitude) }); navigate('/'); }
    catch (err: any) { setError(err.response?.data?.error || 'Failed to create resource'); } finally { setLoading(false); }
  };
  return (<div className="max-w-2xl mx-auto px-4 py-8"><div className="bg-gray-800 rounded-xl p-8"><h2 className="text-2xl font-bold text-emerald-400 mb-6">Offer Help</h2>{error && (<div className="bg-red-900/50 text-red-200 px-4 py-3 rounded-lg mb-6">{error}</div>)}<form onSubmit={handleSubmit} className="space-y-6"><div><label className="block text-sm text-gray-300 mb-1">Title</label><input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div><div><label className="block text-sm text-gray-300 mb-1">Category</label><select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white">{['shelter','medical','food','power','water','transport','clothing','other'].map(c => <option key={c} value={c}>{c}</option>)}</select></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-sm text-gray-300 mb-1">Latitude</label><input type="number" step="any" required value={latitude} onChange={(e) => setLatitude(e.target.value)} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div><div><label className="block text-sm text-gray-300 mb-1">Longitude</label><input type="number" step="any" required value={longitude} onChange={(e) => setLongitude(e.target.value)} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div></div><div className="flex gap-4"><button type="button" onClick={() => navigate('/')} className="flex-1 bg-gray-600 text-white font-bold py-3 rounded-lg">Cancel</button><button type="submit" disabled={loading} className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-lg">{loading ? 'Creating...' : 'Offer Help'}</button></div></form></div></div>);
}
