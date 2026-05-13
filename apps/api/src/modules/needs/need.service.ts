import { pool } from '../../config/database';
import { getGridCellId } from '../../utils/geospatial';
export const createNeed = async (data: any) => {
  const gridCellId = getGridCellId(data.latitude, data.longitude, 12);
  const result = await pool.query(
    `INSERT INTO needs (user_id, title, description, category, urgency, location, grid_cell_id, requested_quantity)
     VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography, $8, $9) RETURNING *`,
    [data.userId, data.title, data.description, data.category, data.urgency || 'medium', data.longitude, data.latitude, gridCellId, data.requestedQuantity || 1]
  );
  return result.rows[0];
};
export const findNearbyNeeds = async (lat: number, lng: number, category?: string, radius: number = 5000) => {
  let query = `SELECT n.*, ST_X(n.location::geometry) as longitude, ST_Y(n.location::geometry) as latitude,
    ST_Distance(n.location::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) as distance_meters,
    u.display_name as requester_name FROM needs n JOIN users u ON n.user_id = u.id WHERE n.status = 'open'
    AND ST_DWithin(n.location::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)`;
  const params: any[] = [lng, lat, radius];
  if (category) { query += ` AND n.category = $4`; params.push(category); }
  query += ` ORDER BY CASE n.urgency WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END, distance_meters ASC LIMIT 20`;
  const result = await pool.query(query, params); return result.rows;
};
