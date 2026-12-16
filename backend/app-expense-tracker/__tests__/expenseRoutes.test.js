const express = require('express');
const request = require('supertest');
const walletRoutes = require('../routes/walletRoutes');
const categoryRoutes = require('../routes/categoryRoutes');
const spendingRoutes = require('../routes/spendingRoutes');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/wallets', walletRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/spending', spendingRoutes);
  return app;
};

describe('Expense Tracker API (/api/wallets, /api/categories, /api/spending)', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  describe('Auth & App-Level Permissions', () => {
    it('rejects unauthenticated requests (401) and unauthorized apps (403)', async () => {
      const noAuth = await request(app).get('/api/wallets');
      expect(noAuth.status).toBe(401);

      const { authHeader } = await createAuthenticatedUser({
        allowedApps: ['BOOK_TRACKER']
      });
      const [w, c, s] = await Promise.all([
        request(app).get('/api/wallets').set(authHeader),
        request(app).get('/api/categories/tree').set(authHeader),
        request(app).get('/api/spending/summary').set(authHeader)
      ]);
      expect(w.status).toBe(403);
      expect(c.status).toBe(403);
      expect(s.status).toBe(403);
    });
  });

  describe('Wallets, Categories & ACID Spending Transactions', () => {
    it('manages wallets, categories, top-ups, transfers, and spending reversals atomically', async () => {
      const { user, authHeader } = await createAuthenticatedUser({
        allowedApps: ['EXPENSE_TRACKER']
      });

      // 1. Create Master Pool (Drawer)
      const drawerRes = await request(app)
        .post('/api/wallets')
        .set(authHeader)
        .send({
          walletName: 'Master Drawer',
          isGeneralPool: true,
          balance: 10000,
          targetAllowance: 5000
        });
      expect(drawerRes.status).toBe(201);
      const drawerId = drawerRes.body._id;

      // Duplicate Master Pool -> 400
      const dupPool = await request(app)
        .post('/api/wallets')
        .set(authHeader)
        .send({ walletName: 'Second Drawer', isGeneralPool: true });
      expect(dupPool.status).toBe(400);

      // 2. Create Member Wallet & test updateWallet mass-assignment protection
      const memberRes = await request(app)
        .post('/api/wallets')
        .set(authHeader)
        .send({
          walletName: 'Cash Pocket',
          user: user._id,
          targetAllowance: 2000
        });
      expect(memberRes.status).toBe(201);
      const memberId = memberRes.body._id;

      const updWallet = await request(app)
        .put(`/api/wallets/${memberId}`)
        .set(authHeader)
        .send({ walletName: 'Daily Cash', balance: 999999, isGeneralPool: true });
      expect(updWallet.status).toBe(200);
      expect(updWallet.body.walletName).toBe('Daily Cash');
      expect(updWallet.body.balance).toBe(0);
      expect(updWallet.body.isGeneralPool).toBe(false);

      // 3. Top-up Member Wallet from Drawer (2000)
      const badTopUp = await request(app)
        .post(`/api/wallets/${memberId}/topup`)
        .set(authHeader)
        .send({ amount: -100 });
      expect(badTopUp.status).toBe(400);

      const topUp = await request(app)
        .post(`/api/wallets/${memberId}/topup`)
        .set(authHeader)
        .send({ amount: 2000 });
      expect(topUp.status).toBe(200);
      expect(topUp.body.newBalance).toBe(2000);

      // 4. Create Parent + Sub-Category
      const catRes = await request(app)
        .post('/api/categories')
        .set(authHeader)
        .send({ label: 'Food' });
      expect(catRes.status).toBe(201);
      const parentCatId = catRes.body.data._id;

      const subCatRes = await request(app)
        .post(`/api/categories/${parentCatId}/sub`)
        .set(authHeader)
        .send({ label: 'Coffee' });
      expect(subCatRes.status).toBe(201);
      const subCatId = subCatRes.body.data._id;

      const treeRes = await request(app).get('/api/categories/tree').set(authHeader);
      expect(treeRes.status).toBe(200);
      expect(treeRes.body.data.some((c) => c.label === 'Food' && c.subCategories.length === 1)).toBe(true);

      // 5. Add Spending (DEBIT 350 -> balance 1650)
      const badSpend = await request(app)
        .post('/api/spending')
        .set(authHeader)
        .send({ amount: -50, category: subCatId, sourceWallet: memberId });
      expect(badSpend.status).toBe(400);

      const spendRes = await request(app)
        .post('/api/spending')
        .set(authHeader)
        .send({
          amount: 350,
          type: 'DEBIT',
          category: subCatId,
          sourceWallet: memberId,
          description: 'Morning espresso'
        });
      expect(spendRes.status).toBe(201);

      // Check history & ReDoS-safe search
      const now = new Date();
      const histRes = await request(app)
        .get(`/api/spending/history?month=${now.getMonth()}&year=${now.getFullYear()}&search=((((espresso`)
        .set(authHeader);
      expect(histRes.status).toBe(200);

      const walletHist = await request(app)
        .get(`/api/spending/history/${memberId}`)
        .set(authHeader);
      expect(walletHist.status).toBe(200);
      const debitEntry = walletHist.body.data.find((d) => d.description === 'Morning espresso');
      expect(debitEntry).toBeDefined();
      expect(debitEntry.balanceBefore).toBe(2000);
      expect(debitEntry.balanceAfter).toBe(1650);
      expect(debitEntry.subCategory).toBe('Coffee');

      // 6. Edit Spending (350 -> 500 => balance 1500)
      const editRes = await request(app)
        .put(`/api/spending/${debitEntry._id}`)
        .set(authHeader)
        .send({ amount: 500, description: 'Espresso + croissant' });
      expect(editRes.status).toBe(200);
      expect(editRes.body.updatedSpending.balanceAfter).toBe(1500);

      // 7. Delete Spending (reverses 500 -> balance 2000)
      const delRes = await request(app)
        .delete(`/api/spending/${debitEntry._id}`)
        .set(authHeader);
      expect(delRes.status).toBe(200);

      // 8. Reconcile Wallet (already synced -> 200)
      const recRes = await request(app)
        .post(`/api/wallets/${memberId}/reconcile`)
        .set(authHeader)
        .send({ actualCash: 2000 });
      expect(recRes.status).toBe(200);

      // 9. Transfer Funds & Summary
      const transferRes = await request(app)
        .post('/api/wallets/transfer')
        .set(authHeader)
        .send({ sourceWallet: memberId, targetWallet: drawerId, amount: 500 });
      expect(transferRes.status).toBe(200);

      const summaryRes = await request(app).get('/api/spending/summary').set(authHeader);
      expect(summaryRes.status).toBe(200);
      expect(summaryRes.body.wallets.length).toBe(2);
    });
  });
});
