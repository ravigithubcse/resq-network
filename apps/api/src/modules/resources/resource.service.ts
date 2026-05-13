import { pool } from '../../config/database';
import { getGridCellId } from '../../utils/geospatial';
import crypto from 'crypto';
export const createResource = async (data: any) => {
  const gridCellId = getGridCellId(data.latitude, data.longitude, 12);
  const hashInput = `${data.title}-${data.description}-${Date.now()}`;
  const verificationHash = crypto.createHash('sha256').update(hashInput).digest('hex');
  const result = await pool.query(
    `INSERT INTO resources (user_id, title, description, category, quantity, location, grid_cell_id, address_text, verification_hash)
     VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography, $8, $9, $10) RETURNING *`,
    [data.userId, data.title, data.description, data.category, data.quantity || 1, data.longitude, data.latitude, gridCellId, data.addressText, verificationHash]
  );
  return result.rows[0];
};
export const findNearbyResources = async (lat: number, lng: number, category?: string, radius: number = 5000, limit: number = 20) => {
  let query = `SELECT r.id, r.title, r.description, r.category, r.status, ST_X(r.location::geometry) as longitude, ST_Y(r.location::geometry) as latitude,
    ST_Distance(r.location::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) as distance_meters,
    u.display_name as provider_name, u.reputation_score FROM resources r JOIN users u ON r.user_id = u.id WHERE r.status = 'available'
    AND ST_DWithin(r.location::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)`;
  const params: any[] = [lng, lat, radius];
  if (category) { query += ` AND r.category = $4`; params.push(category); }
  query += ` ORDER BY distance_meters ASC, u.reputation_score DESC LIMIT $${params.length + 1}`; params.push(limit);
  const result = await pool.query(query, params); return result.rows;
};
