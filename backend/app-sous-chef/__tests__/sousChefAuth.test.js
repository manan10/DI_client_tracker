const express = require('express');
const request = require('supertest');
const recipeRoutes = require('../routes/recipeRoutes');
const SousChefUser = require('../models/SousChefUser');
const User = require('../../authentication/User');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/recipes', recipeRoutes);
  return app;
};

describe('Sous Chef Decoupled Auth (/api/recipes/auth)', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  it('registers a new SousChefUser in its own collection without touching internal Users', async () => {
    const res = await request(app).post('/api/recipes/auth/signup').send({
      name: 'Chef One',
      username: 'chef_one',
      email: 'chef1@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.scope).toBe('sous-chef');
    expect(res.body.user.username).toBe('chef_one');

    expect(await SousChefUser.countDocuments()).toBe(1);
    expect(await User.countDocuments()).toBe(0);
  });

  it('rejects duplicate email or username on signup with 409', async () => {
    await request(app).post('/api/recipes/auth/signup').send({
      name: 'Chef One',
      username: 'chef_one',
      email: 'chef1@example.com',
      password: 'password123',
    });

    const dupEmail = await request(app).post('/api/recipes/auth/signup').send({
      name: 'Chef Two',
      username: 'chef_two',
      email: 'chef1@example.com',
      password: 'password123',
    });
    expect(dupEmail.status).toBe(409);

    const dupUser = await request(app).post('/api/recipes/auth/signup').send({
      name: 'Chef Two',
      username: 'chef_one',
      email: 'chef2@example.com',
      password: 'password123',
    });
    expect(dupUser.status).toBe(409);
  });

  it('logs in with either email or username and accesses protected recipe routes', async () => {
    const signup = await request(app).post('/api/recipes/auth/signup').send({
      name: 'Chef One',
      username: 'chef_one',
      email: 'chef1@example.com',
      password: 'password123',
    });

    const login = await request(app).post('/api/recipes/auth/login').send({
      identifier: 'chef_one',
      password: 'password123',
    });
    expect(login.status).toBe(200);

    const me = await request(app)
      .get('/api/recipes/auth/me')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.scope).toBe('sous-chef');

    const recipes = await request(app)
      .get('/api/recipes')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(recipes.status).toBe(200);
  });

  it('still allows internal users with SOUS_CHEF access (dual-auth)', async () => {
    const { token } = await createAuthenticatedUser({ allowedApps: ['SOUS_CHEF'] });
    const res = await request(app)
      .get('/api/recipes')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const meRes = await request(app)
      .get('/api/recipes/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(403);
  });
});
