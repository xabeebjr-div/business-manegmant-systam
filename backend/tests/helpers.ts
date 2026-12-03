import request from 'supertest';
import { createApp } from '../src/app';

export const app = createApp();

export async function login(email = 'admin@test.com', password = 'Test1234'): Promise<string> {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.data.token as string;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
