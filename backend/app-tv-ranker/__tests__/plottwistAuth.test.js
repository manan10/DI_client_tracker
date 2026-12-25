const express = require('express');
const request = require('supertest');
const showRoutes = require('../routes/showRoutes');
const showListRoutes = require('../routes/showListRoutes');
const PlottwistUser = require('../models/PlottwistUser');
const User = require('../../authentication/User');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/shows', showRoutes);
  app.use('/api/lists', showListRoutes);
  return app;
};

describe('PlotTwist Decoupled Auth (/api/shows/auth)', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  it('registers a new PlottwistUser in its own collection without touching internal Users', async () => {
    const res = await request(app).post('/api/shows/auth/signup').send({
      name: 'Viewer One',
      username: 'viewer_one',
      email: 'viewer1@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.scope).toBe('plottwist');
    expect(res.body.user.username).toBe('viewer_one');

    expect(await PlottwistUser.countDocuments()).toBe(1);
    expect(await User.countDocuments()).toBe(0);
  });

  it('rejects duplicate email or username on signup with 409', async () => {
    await request(app).post('/api/shows/auth/signup').send({
      name: 'Viewer One',
      username: 'viewer_one',
      email: 'viewer1@example.com',
      password: 'password123',
    });

    const dupEmail = await request(app).post('/api/shows/auth/signup').send({
      name: 'Viewer Two',
      username: 'viewer_two',
      email: 'viewer1@example.com',
      password: 'password123',
    });
    expect(dupEmail.status).toBe(409);

    const dupUser = await request(app).post('/api/shows/auth/signup').send({
      name: 'Viewer Two',
      username: 'viewer_one',
      email: 'viewer2@example.com',
      password: 'password123',
    });
    expect(dupUser.status).toBe(409);
  });

  it('logs in with either email or username and accesses protected show & list routes', async () => {
    const signup = await request(app).post('/api/shows/auth/signup').send({
      name: 'Viewer One',
      username: 'viewer_one',
      email: 'viewer1@example.com',
      password: 'password123',
    });

    const login = await request(app).post('/api/shows/auth/login').send({
      identifier: 'viewer_one',
      password: 'password123',
    });
    expect(login.status).toBe(200);

    const me = await request(app)
      .get('/api/shows/auth/me')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.scope).toBe('plottwist');

    const lists = await request(app)
      .get('/api/lists')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(lists.status).toBe(200);
  });

  it('still allows internal users with SHOW_RATER access (dual-auth)', async () => {
    const { token } = await createAuthenticatedUser({ allowedApps: ['SHOW_RATER'] });
    const res = await request(app)
      .get('/api/shows/ratings/my')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const meRes = await request(app)
      .get('/api/shows/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(403);
  });
});
