const express = require('express');
const request = require('supertest');
const bookRoutes = require('../routes/bookRoutes');
const BookmarkdUser = require('../models/BookmarkdUser');
const User = require('../../authentication/User');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/books', bookRoutes);
  return app;
};

describe('Bookmark’d Decoupled Auth (/api/books/auth)', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  it('registers a new BookmarkdUser in its own collection without touching internal Users', async () => {
    const res = await request(app).post('/api/books/auth/signup').send({
      name: 'Reader One',
      username: 'reader_one',
      email: 'reader1@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.scope).toBe('bookmarkd');
    expect(res.body.user.username).toBe('reader_one');

    expect(await BookmarkdUser.countDocuments()).toBe(1);
    expect(await User.countDocuments()).toBe(0);
  });

  it('rejects duplicate email or username on signup with 409', async () => {
    await request(app).post('/api/books/auth/signup').send({
      name: 'Reader One',
      username: 'reader_one',
      email: 'reader1@example.com',
      password: 'password123',
    });

    const dupEmail = await request(app).post('/api/books/auth/signup').send({
      name: 'Reader Two',
      username: 'reader_two',
      email: 'reader1@example.com',
      password: 'password123',
    });
    expect(dupEmail.status).toBe(409);

    const dupUser = await request(app).post('/api/books/auth/signup').send({
      name: 'Reader Two',
      username: 'reader_one',
      email: 'reader2@example.com',
      password: 'password123',
    });
    expect(dupUser.status).toBe(409);
  });

  it('logs in with either email or username and rejects wrong password', async () => {
    await request(app).post('/api/books/auth/signup').send({
      name: 'Reader One',
      username: 'reader_one',
      email: 'reader1@example.com',
      password: 'password123',
    });

    const byEmail = await request(app).post('/api/books/auth/login').send({
      identifier: 'reader1@example.com',
      password: 'password123',
    });
    expect(byEmail.status).toBe(200);
    expect(byEmail.body.token).toBeTruthy();

    const byUsername = await request(app).post('/api/books/auth/login').send({
      identifier: 'reader_one',
      password: 'password123',
    });
    expect(byUsername.status).toBe(200);
    expect(byUsername.body.token).toBeTruthy();

    const wrongPw = await request(app).post('/api/books/auth/login').send({
      identifier: 'reader_one',
      password: 'wrongpassword',
    });
    expect(wrongPw.status).toBe(401);
  });

  it('allows BookmarkdUser to access /api/books/my and /api/books/auth/me', async () => {
    const signup = await request(app).post('/api/books/auth/signup').send({
      name: 'Reader One',
      username: 'reader_one',
      email: 'reader1@example.com',
      password: 'password123',
    });

    const authHeader = { Authorization: `Bearer ${signup.body.token}` };

    const myBooks = await request(app).get('/api/books/my').set(authHeader);
    expect(myBooks.status).toBe(200);

    const me = await request(app).get('/api/books/auth/me').set(authHeader);
    expect(me.status).toBe(200);
    expect(me.body.user.scope).toBe('bookmarkd');
  });

  it('keeps internal BOOK_TRACKER users working on /api/books/my while blocking /api/books/auth/me', async () => {
    const { authHeader } = await createAuthenticatedUser({
      allowedApps: ['BOOK_TRACKER'],
    });

    const myBooks = await request(app).get('/api/books/my').set(authHeader);
    expect(myBooks.status).toBe(200);

    const me = await request(app).get('/api/books/auth/me').set(authHeader);
    expect(me.status).toBe(403);
  });
});
