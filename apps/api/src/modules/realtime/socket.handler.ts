import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { pubClient, subClient } from '../../config/redis';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/database';
import { getResourcesByGrid } from '../resources/resource.service';
interface AuthenticatedSocket extends Socket { userId?: string; currentGrid?: string; }
export const initializeRealtime = (io: Server) => {
  io.adapter(createAdapter(pubClient, subClient));
  io.use(async (socket: AuthenticatedSocket, next) => {
    try { const token = socket.handshake.auth.token; if (!token) return next(new Error('No token')); const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any; socket.userId = decoded.userId; next(); }
    catch (err) { next(new Error('Authentication error')); }
  });
  io.on('connection', (socket: AuthenticatedSocket) => {
    socket.on('subscribe-grid', async (gridId: string) => {
      if (socket.currentGrid) socket.leave(`grid:${socket.currentGrid}`);
      socket.join(`grid:${gridId}`); socket.currentGrid = gridId;
      await pool.query(`INSERT INTO user_presence (user_id, current_grid_cell, is_online, socket_id, last_heartbeat) VALUES ($1, $2, true, $3, NOW()) ON CONFLICT (user_id) DO UPDATE SET current_grid_cell = $2, is_online = true, socket_id = $3, last_heartbeat = NOW()`, [socket.userId, gridId, socket.id]);
      try { const resources = await getResourcesByGrid(gridId); socket.emit('grid-snapshot', { gridId, resources, needs: [] }); } catch (err) {}
    });
    socket.on('disconnect', async () => { if (socket.userId) await pool.query('UPDATE user_presence SET is_online = false WHERE user_id = $1', [socket.userId]); });
  });
};
