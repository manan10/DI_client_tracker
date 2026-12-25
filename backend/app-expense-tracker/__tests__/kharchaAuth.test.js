const express = require('express');
const request = require('supertest');
const spendingRoutes = require('../routes/spendingRoutes');
const walletRoutes = require('../routes/walletRoutes');
const KharchaUser = require('../models/KharchaUser');
const User = require('../../authentication/User');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/spending', spendingRoutes);
  app.use('/api/wallets', walletRoutes);
  return app;
};

describe('Kharcha Paani Invite-Only Decoupled Auth (/api/spending/auth)', () => {
  let app;
  const origInviteCode = process.env.KHARCHA_INVITE_CODE;

  beforeAll(() => {
    app = createTestApp();
  });

  afterEach(() => {
    if (origInviteCode === undefined) {
      delete process.env.KHARCHA_INVITE_CODE;
    } else {
      process.env.KHARCHA_INVITE_CODE = origInviteCode;
    }
  });

  it('blocks public signup with 403 when invite code is missing or invalid', async () => {
    delete process.env.KHARCHA_INVITE_CODE;

    const resNoEnv = await request(app).post('/api/spending/auth/signup').send({
      name: 'Stranger',
      username: 'stranger',
      email: 'stranger@example.com',
      password: 'password123',
    });
    expect(resNoEnv.status).toBe(403);
    expect(await KharchaUser.countDocuments()).toBe(0);

    process.env.KHARCHA_INVITE_CODE = 'FAMILY-2026';
    const resWrongCode = await request(app).post('/api/spending/auth/signup').send({
      name: 'Stranger',
      username: 'stranger',
      email: 'stranger@example.com',
      password: 'password123',
      inviteCode: 'WRONG',
    });
    expect(resWrongCode.status).toBe(403);
    expect(await KharchaUser.countDocuments()).toBe(0);
  });

  it('allows invited signup, login, /me, /users, and protected wallet routes', async () => {
    process.env.KHARCHA_INVITE_CODE = 'FAMILY-2026';

    const signup = await request(app).post('/api/spending/auth/signup').send({
      name: 'Family Member',
      username: 'family_one',
      email: 'family1@example.com',
      password: 'password123',
      inviteCode: 'FAMILY-2026',
    });
    expect(signup.status).toBe(201);
    expect(signup.body.user.scope).toBe('kharcha');
    expect(await User.countDocuments()).toBe(0);

    const usersRes = await request(app).get('/api/spending/auth/users');
    expect(usersRes.status).toBe(200);
    expect(usersRes.body.length).toBe(1);
    expect(usersRes.body[0].username).toBe('family_one');
    expect(usersRes.body[0]).not.toHaveProperty('password');

    const login = await request(app).post('/api/spending/auth/login').send({
      identifier: 'family_one',
      password: 'password123',
    });
    expect(login.status).toBe(200);

    const me = await request(app)
      .get('/api/spending/auth/me')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.scope).toBe('kharcha');

    const wallets = await request(app)
      .get('/api/wallets')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(wallets.status).toBe(200);
  });

  it('still allows internal users with EXPENSE_TRACKER access (dual-auth)', async () => {
    const { token } = await createAuthenticatedUser({ allowedApps: ['EXPENSE_TRACKER'] });
    const res = await request(app)
      .get('/api/wallets')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const meRes = await request(app)
      .get('/api/spending/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(403);
  });
});
