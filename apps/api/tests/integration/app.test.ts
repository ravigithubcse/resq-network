import request from 'supertest';
import { app } from '../../src/index';
import { pool } from '../../src/config/database';
describe('ResQ API End-to-End', () => {
  let authToken: string;
  beforeAll(async () => {
    await pool.query("DELETE FROM matches WHERE need_id IN (SELECT id FROM needs WHERE title LIKE 'TEST%')");
    await pool.query("DELETE FROM resources WHERE title LIKE 'TEST%'"); await pool.query("DELETE FROM needs WHERE title LIKE 'TEST%'");
    await pool.query("DELETE FROM users WHERE email = 'test-resq@example.com'");
  });
  it('should register a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'test-resq@example.com', password: 'SecurePass123!', displayName: 'Test ResQ User' }).expect(201);
    expect(res.body.user).toHaveProperty('id'); authToken = res.body.accessToken;
  });
  it('should login the user', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'test-resq@example.com', password: 'SecurePass123!' }).expect(200);
    expect(res.body.accessToken).toBeTruthy();
  });
  it('should get current user profile', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${authToken}`).expect(200);
    expect(res.body.displayName).toBe('Test ResQ User');
  });
  it('should create a resource', async () => {
    const res = await request(app).post('/api/resources').set('Authorization', `Bearer ${authToken}`).send({ title: 'TEST Emergency Generator', category: 'power', quantity: 1, latitude: 40.6782, longitude: -73.9442 }).expect(201);
    expect(res.body).toHaveProperty('id');
  });
  it('should find nearby resources', async () => {
    const res = await request(app).get('/api/resources/nearby').query({ lat: 40.6782, lng: -73.9442, category: 'power', radius: 10000 }).expect(200);
    expect(res.body.resources.length).toBeGreaterThan(0);
  });
  it('should create a need', async () => {
    const res = await request(app).post('/api/needs').set('Authorization', `Bearer ${authToken}`).send({ title: 'TEST Need Generator', category: 'power', urgency: 'critical', latitude: 40.6800, longitude: -73.9500 }).expect(201);
    expect(res.body).toHaveProperty('id');
  });
  it('should trigger AI matching', async () => {
    const res = await request(app).post('/api/matching/trigger').set('Authorization', `Bearer ${authToken}`).send({ needId: res.body.id }).expect(200);
    expect(res.body.matches).toBeInstanceOf(Array);
  });
  it('should return health check', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });
  afterAll(async () => {
    await pool.query("DELETE FROM matches WHERE need_id IN (SELECT id FROM needs WHERE title LIKE 'TEST%')");
    await pool.query("DELETE FROM resources WHERE title LIKE 'TEST%'"); await pool.query("DELETE FROM needs WHERE title LIKE 'TEST%'");
    await pool.query("DELETE FROM users WHERE email = 'test-resq@example.com'"); await pool.end();
  });
});
