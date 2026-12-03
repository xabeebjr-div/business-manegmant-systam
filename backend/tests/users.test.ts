import request from 'supertest';
import { reset } from '../src/repositories';
import { app, bearer, login } from './helpers';

beforeEach(async () => {
  await reset();
});

describe('users / settings', () => {
  it('lets an admin list users and change roles', async () => {
    const admin = await login('admin@test.com');
    const list = await request(app).get('/api/users').set(bearer(admin));
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(2);
    expect(list.body.data[0].passwordHash).toBeUndefined();

    const res = await request(app).patch('/api/users/u2/role').set(bearer(admin)).send({ role: 'admin' });
    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe('admin');
  });

  it('forbids staff and protects the last admin', async () => {
    const staff = await login('staff@test.com');
    const denied = await request(app).get('/api/users').set(bearer(staff));
    expect(denied.status).toBe(403);

    const admin = await login('admin@test.com');
    const last = await request(app).patch('/api/users/u1/role').set(bearer(admin)).send({ role: 'staff' });
    expect(last.status).toBe(409);
    expect(last.body.error.code).toBe('LAST_ADMIN');

    const invalid = await request(app).patch('/api/users/u2/role').set(bearer(admin)).send({ role: 'owner' });
    expect(invalid.status).toBe(400);
  });
});
