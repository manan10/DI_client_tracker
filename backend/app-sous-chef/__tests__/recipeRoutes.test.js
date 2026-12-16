const express = require('express');
const request = require('supertest');
const recipeRoutes = require('../routes/recipeRoutes');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/recipes', recipeRoutes);
  return app;
};

describe('Sous Chef API (/api/recipes)', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  describe('Auth & App-Level Permissions', () => {
    it('rejects unauthenticated requests with 401 and unauthorized apps with 403', async () => {
      const noAuth = await request(app).get('/api/recipes');
      expect(noAuth.status).toBe(401);

      const { authHeader } = await createAuthenticatedUser({
        allowedApps: ['BOOK_TRACKER']
      });
      const forbidden = await request(app).get('/api/recipes').set(authHeader);
      expect(forbidden.status).toBe(403);
    });
  });

  describe('Recipe CRUD, Portion Scaling & Security', () => {
    it('creates a recipe, scales portions, and rejects unsafe coverImage', async () => {
      const { authHeader } = await createAuthenticatedUser({ allowedApps: ['SOUS_CHEF'] });

      const badCover = await request(app)
        .post('/api/recipes')
        .set(authHeader)
        .send({
          title: 'Bad Cover Recipe',
          coverImage: 'javascript:alert(1)'
        });
      expect(badCover.status).toBe(400);

      const createRes = await request(app)
        .post('/api/recipes')
        .set(authHeader)
        .send({
          title: 'Paneer Tikka',
          cuisine: 'Indian',
          courseType: 'Appetizer / Snack',
          baseServings: 4,
          dietaryFlags: { isVegetarian: true, isJain: false },
          ingredients: [
            { name: 'Paneer', quantity: 250, unit: 'grams', isPantryStaple: false },
            { name: 'Salt', quantity: 1, unit: 'tsp', isPantryStaple: true }
          ],
          instructions: [{ stepNumber: 1, instruction: 'Marinate and grill.' }]
        });

      expect(createRes.status).toBe(201);
      const recipeId = createRes.body.data._id;

      // Portion scaling to 8 servings (2x)
      const scaledRes = await request(app)
        .get(`/api/recipes/${recipeId}?targetServings=8`)
        .set(authHeader);
      expect(scaledRes.status).toBe(200);
      expect(scaledRes.body.data.scaleFactor).toBe(2);
      expect(scaledRes.body.data.ingredients[0].scaledQuantity).toBe(500);
    });

    it('prevents other users from updating or deleting another user’s recipe', async () => {
      const userA = await createAuthenticatedUser({
        username: 'chef_a',
        email: 'chefa@test.com',
        allowedApps: ['SOUS_CHEF']
      });
      const userB = await createAuthenticatedUser({
        username: 'chef_b',
        email: 'chefb@test.com',
        allowedApps: ['SOUS_CHEF']
      });

      const created = await request(app)
        .post('/api/recipes')
        .set(userA.authHeader)
        .send({ title: 'Secret Dal', baseServings: 2 });
      const recipeId = created.body.data._id;

      const updateB = await request(app)
        .put(`/api/recipes/${recipeId}`)
        .set(userB.authHeader)
        .send({ title: 'Stolen Dal' });
      expect(updateB.status).toBe(403);

      const deleteB = await request(app)
        .delete(`/api/recipes/${recipeId}`)
        .set(userB.authHeader);
      expect(deleteB.status).toBe(403);

      const deleteA = await request(app)
        .delete(`/api/recipes/${recipeId}`)
        .set(userA.authHeader);
      expect(deleteA.status).toBe(200);
    });
  });

  describe('Smart Pantry Suggester & AI Rate Limiting', () => {
    it('matches recipes based on available ingredients and dietary flags', async () => {
      const { authHeader } = await createAuthenticatedUser({ allowedApps: ['SOUS_CHEF'] });

      await request(app)
        .post('/api/recipes')
        .set(authHeader)
        .send({
          title: 'Jeera Rice',
          dietaryFlags: { isVegetarian: true, isJain: true },
          ingredients: [
            { name: 'Basmati Rice', quantity: 1, unit: 'cup', isPantryStaple: false },
            { name: 'Cumin', quantity: 1, unit: 'tsp', isPantryStaple: true }
          ]
        });

      await request(app)
        .post('/api/recipes')
        .set(authHeader)
        .send({
          title: 'Aloo Paratha',
          dietaryFlags: { isVegetarian: true, isJain: false },
          ingredients: [
            { name: 'Potato', quantity: 2, unit: 'pcs', isPantryStaple: false },
            { name: 'Wheat Flour', quantity: 2, unit: 'cup', isPantryStaple: false }
          ]
        });

      const suggestRes = await request(app)
        .post('/api/recipes/suggest')
        .set(authHeader)
        .send({
          availableIngredients: ['Basmati Rice'],
          dietaryFilters: { isJain: true }
        });

      expect(suggestRes.status).toBe(200);
      expect(suggestRes.body.data.makeNow.length).toBe(1);
      expect(suggestRes.body.data.makeNow[0].title).toBe('Jeera Rice');
    });

    it('rejects unsupported parse-url links (400) and enforces rate limit (429)', async () => {
      const { authHeader } = await createAuthenticatedUser({ allowedApps: ['SOUS_CHEF'] });

      for (let i = 0; i < 15; i++) {
        const res = await request(app)
          .post('/api/recipes/parse-url')
          .set(authHeader)
          .send({ url: 'http://169.254.169.254/latest/meta-data' });
        expect(res.status).toBe(400);
      }

      const limited = await request(app)
        .post('/api/recipes/parse-url')
        .set(authHeader)
        .send({ url: 'https://example.com' });
      expect(limited.status).toBe(429);
      expect(limited.headers['retry-after']).toBeDefined();
    });
  });
});
