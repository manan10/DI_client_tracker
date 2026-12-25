const express = require('express');
const mongoose = require('mongoose');
const request = require('supertest');
const spendingRoutes = require('../routes/spendingRoutes');
const walletRoutes = require('../routes/walletRoutes');
const KharchaUser = require('../models/KharchaUser');
const Wallet = require('../models/Wallet');
const Spending = require('../models/Spending');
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

  it('allows invited signup, login, /me, and protected wallet routes', async () => {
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

  it('requires admin credentials and ports all eligible EXPENSE_TRACKER users and data at once', async () => {
    await createAuthenticatedUser({
      username: 'non_admin',
      email: 'nonadmin@example.com',
      password: 'password123',
      isAdmin: false,
      allowedApps: ['EXPENSE_TRACKER'],
    });

    const { user: admin } = await createAuthenticatedUser({
      username: 'family_admin',
      email: 'admin@example.com',
      password: 'password123',
      allowedApps: ['EXPENSE_TRACKER'],
    });
    admin.isAdmin = true;
    await admin.save();

    const { user: member } = await createAuthenticatedUser({
      username: 'family_member',
      email: 'member@example.com',
      password: 'password123',
      isAdmin: false,
      allowedApps: ['EXPENSE_TRACKER'],
    });

    const wallet = await Wallet.create({
      user: member._id,
      walletName: 'Member Wallet',
      balance: 1000,
    });
    const spending = await Spending.create({
      amount: 250,
      type: 'DEBIT',
      category: new mongoose.Types.ObjectId(),
      sourceWallet: wallet._id,
      recordedBy: member._id,
    });

    const nonAdminRes = await request(app).post('/api/spending/auth/port-all').send({
      identifier: 'non_admin',
      password: 'password123',
    });
    expect(nonAdminRes.status).toBe(403);

    const res = await request(app).post('/api/spending/auth/port-all').send({
      identifier: 'family_admin',
      password: 'password123',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.summary).toEqual({
      portedUsers: 3,
      existingUsers: 0,
      walletsRemapped: 1,
      spendingsRemapped: 1,
    });

    const portedMember = await KharchaUser.findOne({ username: 'family_member' });
    expect(portedMember).toBeTruthy();

    const usersRes = await request(app).get('/api/spending/auth/users');
    expect(usersRes.status).toBe(200);
    expect(usersRes.body.length).toBe(3);
    expect(usersRes.body[0]).toHaveProperty('username');
    expect(usersRes.body[0]).not.toHaveProperty('password');
    const updatedWallet = await Wallet.findById(wallet._id);
    const updatedSpending = await Spending.findById(spending._id);
    expect(updatedWallet.user.toString()).toBe(portedMember._id.toString());
    expect(updatedSpending.recordedBy.toString()).toBe(portedMember._id.toString());
    expect(await KharchaUser.findOne({ username: 'family_admin' })).toBeTruthy();
    expect(admin._id).toBeTruthy();
  });
});
