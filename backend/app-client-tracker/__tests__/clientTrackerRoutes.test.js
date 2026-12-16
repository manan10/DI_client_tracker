const express = require('express');
const request = require('supertest');
const clientRoutes = require('../routes/clientRoutes');
const interactionRoutes = require('../routes/interactionRoutes');
const taskRoutes = require('../routes/taskRoutes');
const commissionRoutes = require('../routes/commissionRoutes');
const amcRoutes = require('../routes/amcRoutes');
const arnRoutes = require('../routes/arnRoutes');
const analyticsRoutes = require('../routes/analyticsRoutes');
const auditRoutes = require('../routes/auditRoutes');
const vaultRoutes = require('../routes/vaultRoutes');
const formsVaultRoutes = require('../routes/formsVaultRoutes');
const clientDataRoutes = require('../routes/clientDataRoutes');
const folioReconRoutes = require('../routes/folioReconRoutes');
const brokerageRoutes = require('../routes/brokerageRoutes');
const blogRoutes = require('../routes/blogRoutes');
const riskInviteRoutes = require('../routes/riskInviteRoutes');
const aiRoutes = require('../routes/aiRoutes');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/clients', clientRoutes);
  app.use('/api/interactions', interactionRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/commissions', commissionRoutes);
  app.use('/api/amcs', amcRoutes);
  app.use('/api/arns', arnRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/audit', auditRoutes);
  app.use('/api/vault', vaultRoutes);
  app.use('/api/forms-vault', formsVaultRoutes);
  app.use('/api/utilities', clientDataRoutes);
  app.use('/api/folios', folioReconRoutes);
  app.use('/api/brokerage', brokerageRoutes);
  app.use('/api/blogs', blogRoutes);
  app.use('/api/risk-invites', riskInviteRoutes);
  app.use('/api/ai', aiRoutes);
  return app;
};

describe('Client Tracker API Security & Core Workflows', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  describe('Zero-Trust Route Protection (401 & 403)', () => {
    const protectedEndpoints = [
      ['get', '/api/clients'],
      ['post', '/api/clients/507f1f77bcf86cd799439011/documents'],
      ['get', '/api/interactions/recent'],
      ['get', '/api/tasks'],
      ['get', '/api/commissions/dashboard-summary'],
      ['get', '/api/amcs'],
      ['get', '/api/arns'],
      ['get', '/api/analytics/global-summary'],
      ['get', '/api/audit/active'],
      ['get', '/api/vault/items'],
      ['get', '/api/forms-vault/folders'],
      ['post', '/api/utilities/merge-investor-data'],
      ['post', '/api/folios/reconcile'],
      ['post', '/api/brokerage/audit'],
      ['post', '/api/ai/refine-notes']
    ];

    it('rejects all private CRM endpoints with 401 when unauthenticated', async () => {
      for (const [method, path] of protectedEndpoints) {
        const res = await request(app)[method](path);
        expect(res.status).toBe(401);
      }
    });

    it('rejects all private CRM endpoints with 403 for users without CLIENT_TRACKER access', async () => {
      const { authHeader } = await createAuthenticatedUser({
        allowedApps: ['BOOK_TRACKER']
      });
      for (const [method, path] of protectedEndpoints) {
        const res = await request(app)[method](path).set(authHeader);
        expect(res.status).toBe(403);
      }
    });

    it('keeps intentionally public blog and risk-invite endpoints accessible without auth', async () => {
      const blogsRes = await request(app).get('/api/blogs/public');
      expect(blogsRes.status).toBe(200);

      const inviteRes = await request(app).get('/api/risk-invites/public/nonexistent-token');
      expect(inviteRes.status).toBe(404);
    });
  });

  describe('Clients, Interactions & Tasks', () => {
    it('creates a client, supports ReDoS-safe search, validates ObjectId, and logs interactions & tasks', async () => {
      const { authHeader } = await createAuthenticatedUser({
        allowedApps: ['CLIENT_TRACKER']
      });

      const createClient = await request(app)
        .post('/api/clients')
        .set(authHeader)
        .send({
          name: 'Aarav Patel',
          pan: 'ABCDE1234F',
          aum: 5000000,
          tier: 'HNI',
          contactDetails: {
            email: 'aarav@example.com',
            phoneNo: '9876543210'
          }
        });
      expect(createClient.status).toBe(201);
      const clientId = createClient.body.data._id;

      // ReDoS-safe search
      const redosSearch = await request(app)
        .get('/api/clients?search=((((a+)+)+)+)')
        .set(authHeader);
      expect(redosSearch.status).toBe(200);

      const matchSearch = await request(app)
        .get('/api/clients?search=ABCDE1234F')
        .set(authHeader);
      expect(matchSearch.status).toBe(200);
      expect(matchSearch.body.count).toBe(1);

      // Invalid ObjectId -> 400
      const badId = await request(app)
        .get('/api/clients/not-a-valid-id')
        .set(authHeader);
      expect(badId.status).toBe(400);

      // Valid ID -> 200 with interactions array
      const detail = await request(app)
        .get(`/api/clients/${clientId}`)
        .set(authHeader);
      expect(detail.status).toBe(200);
      expect(detail.body.data.name).toBe('AARAV PATEL');
      expect(Array.isArray(detail.body.data.interactions)).toBe(true);

      // Create interaction
      const interRes = await request(app)
        .post('/api/interactions')
        .set(authHeader)
        .send({
          client: clientId,
          type: 'Call',
          summary: 'Quarterly portfolio review completed'
        });
      expect(interRes.status).toBe(201);

      // Create task
      const taskRes = await request(app)
        .post('/api/tasks')
        .set(authHeader)
        .send({
          title: 'Send SIP step-up form to Aarav',
          priority: 'HIGH',
          client: clientId
        });
      expect(taskRes.status).toBe(201);
    });
  });

  describe('AI Endpoint Rate Limiting', () => {
    it('enforces 429 rate limit on /api/ai/* after 20 requests', async () => {
      const { authHeader } = await createAuthenticatedUser({
        allowedApps: ['CLIENT_TRACKER']
      });

      for (let i = 0; i < 20; i++) {
        await request(app).post('/api/ai/refine-notes').set(authHeader).send({});
      }

      const limited = await request(app)
        .post('/api/ai/refine-notes')
        .set(authHeader)
        .send({});
      expect(limited.status).toBe(429);
      expect(limited.headers['retry-after']).toBeDefined();
    });
  });
});
