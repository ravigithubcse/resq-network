import axios from 'axios';
import { pool } from '../../config/database';
import { haversineDistance } from '../../utils/geospatial';
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
export const findMatchesForNeed = async (needId: string) => {
  const needResult = await pool.query('SELECT * FROM needs WHERE id = $1', [needId]);
  if (needResult.rows.length === 0) throw new Error('Need not found');
  const need = needResult.rows[0];
  const locResult = await pool.query('SELECT ST_Y(location::geometry) as lat, ST_X(location::geometry) as lng FROM needs WHERE id = $1', [needId]);
  const needLoc = locResult.rows[0];
  const candidatesResult = await pool.query(
    `SELECT r.id, r.title, r.description, r.category, ST_Y(r.location::geometry) as lat, ST_X(r.location::geometry) as lng, u.reputation_score
     FROM resources r JOIN users u ON r.user_id = u.id WHERE r.category = $1 AND r.status = 'available'
     AND ST_DWithin(r.location::geography, (SELECT location::geography FROM needs WHERE id = $2), 20000) AND r.user_id != (SELECT user_id FROM needs WHERE id = $2) LIMIT 50`,
    [need.category, needId]
  );
  const candidates = candidatesResult.rows;
  if (candidates.length === 0) return { matches: [], needId };
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/match`, {
      need_id: needId, need_text: `${need.title} ${need.description || ''}`, need_category: need.category,
      need_location: [needLoc.lat, needLoc.lng],
      candidate_resources: candidates.map(c => ({ id: c.id, description: `${c.title} ${c.description || ''}`, category: c.category, location: [c.lat, c.lng], reputation_score: c.reputation_score }))
    });
    const matches = response.data.matches;
    for (const match of matches) {
      const distance = haversineDistance(needLoc.lat, needLoc.lng, candidates.find(c => c.id === match.resource_id)?.lat || 0, candidates.find(c => c.id === match.resource_id)?.lng || 0) * 1000;
      await pool.query(`INSERT INTO matches (need_id, resource_id, match_score, distance_meters, ai_rationale, status) VALUES ($1, $2, $3, $4, $5, 'pending') ON CONFLICT (need_id, resource_id) DO NOTHING`,
        [needId, match.resource_id, match.match_score, Math.round(distance), match.rationale]);
    }
    return { matches, needId };
  } catch (error) {
    const fallbackMatches = candidates.map(c => {
      const dist = haversineDistance(needLoc.lat, needLoc.lng, c.lat, c.lng) * 1000;
      return { resource_id: c.id, match_score: Math.max(0, 1 - dist/20000), distance_meters: Math.round(dist), rationale: 'Fallback distance-based match' };
    }).sort((a, b) => b.match_score - a.match_score).slice(0, 5);
    return { matches: fallbackMatches, needId, fallback: true };
  }
};
