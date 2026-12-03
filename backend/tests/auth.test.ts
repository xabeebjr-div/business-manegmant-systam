import request from 'supertest';
import { reset } from '../src/repositories';
import { app, bearer, login } from './helpers';

beforeEach(async () => {
  await reset();
});

describe('auth', () => {
  it('logs in the seeded admin and hides the password hash', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Test1234' });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({ email: 'admin@test.com', role: 'admin' });
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('rejects a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Wrong1234' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('registers a new user as staff and rejects duplicates and weak passwords', async () => {
    const body = { name: 'New Person', email: 'new@test.com', password: 'Secret123' };
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('staff');

    const dup = await request(app).post('/api/auth/register').send(body);
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('EMAIL_TAKEN');

    const weak = await request(app).post('/api/auth/register').send({ ...body, email: 'x@test.com', password: 'short' });
    expect(weak.status).toBe(400);
    expect(weak.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(weak.body.error.details)).toBe(true);
  });

  it('protects /me', async () => {
    const anon = await request(app).get('/api/auth/me');
    expect(anon.status).toBe(401);
    expect(anon.body.error.code).toBe('UNAUTHENTICATED');

    const bad = await request(app).get('/api/auth/me').set(bearer('not-a-token'));
    expect(bad.status).toBe(401);

    const token = await login('staff@test.com');
    const me = await request(app).get('/api/auth/me').set(bearer(token));
    expect(me.status).toBe(200);
    expect(me.body.data).toMatchObject({ email: 'staff@test.com', role: 'staff' });
  });
});
