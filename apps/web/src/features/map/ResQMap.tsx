import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useSocket } from '../../hooks/useSocket';
import api from '../../lib/api';
export default function ResQMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const { socket, subscribeToGrid } = useSocket();
  useEffect(() => {
    if (!mapContainer.current) return;
    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || '';
    map.current = new mapboxgl.Map({ container: mapContainer.current, style: 'mapbox://styles/mapbox/dark-v11', center: [-74.006, 40.7128], zoom: 12 });
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    const updateGrid = () => { if (!map.current) return; const center = map.current.getCenter(); const zoom = Math.floor(map.current.getZoom()); const gridId = getGridCellId(center.lat, center.lng, zoom); subscribeToGrid(gridId); };
    map.current.on('moveend', updateGrid);
    map.current.on('load', () => { updateGrid(); loadNearbyItems(-74.006, 40.7128); });
    return () => { map.current?.remove(); };
  }, [subscribeToGrid]);
  useEffect(() => { if (!socket) return; socket.on('grid-snapshot', (snapshot: any) => { setItems(snapshot.resources || []); }); return () => { socket.off('grid-snapshot'); }; }, [socket]);
  const loadNearbyItems = async (lng: number, lat: number) => { try { const res = await api.get(`/resources/nearby?lat=${lat}&lng=${lng}&radius=10000`); setItems(res.data.resources || []); } catch (err) {} };
  return (<div className="relative w-full h-[calc(100vh-64px)]"><div ref={mapContainer} className="w-full h-full" /><div className="absolute top-4 left-4 bg-gray-900/90 p-4 rounded-xl border border-gray-700"><h2 className="text-lg font-bold text-emerald-400 mb-2">Live Grid Status</h2><div className="text-sm text-white">Resources: {items.length}</div></div></div>);
}
function getGridCellId(lat: number, lng: number, zoom: number): string {
  const x = Math.floor((lng + 180) / 360 * Math.pow(2, zoom));
  const y = Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom));
  return `z${zoom}-x${x}-y${y}`;
}
