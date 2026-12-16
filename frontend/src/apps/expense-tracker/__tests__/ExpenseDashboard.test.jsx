import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ExpenseDashboard from '../pages/ExpenseDashboard';

const mockRequest = vi.fn();
const mockFetchWallets = vi.fn();

vi.mock('../../../shared/hooks/useApi', () => ({
  useApi: () => ({
    request: mockRequest,
    loading: false
  })
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useOutletContext: () => ({
      fetchWallets: mockFetchWallets,
      wallets: [
        { _id: 'w-1', walletName: 'Master Drawer', balance: 5000, isGeneralPool: true, isVirtual: false },
        { _id: 'w-2', walletName: 'Cash Pocket', balance: 1500, isGeneralPool: false, isVirtual: false }
      ],
      refreshKey: 0,
      setIsExpenseModalOpen: vi.fn(),
      setIsTopUpModalOpen: vi.fn(),
      setIsTransferModalOpen: vi.fn(),
      setExpenseData: vi.fn(),
      setTopUpData: vi.fn(),
      setTransferData: vi.fn()
    })
  };
});

describe('ExpenseDashboard Page', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    mockFetchWallets.mockReset();
    mockRequest.mockImplementation((url) => {
      if (url === '/spending/summary') {
        return Promise.resolve({
          success: true,
          analytics: { total: 1200, cash: 800, digital: 400 }
        });
      }
      if (url === '/spending/history/all') {
        return Promise.resolve({
          success: true,
          data: [
            {
              _id: 'tx-1',
              amount: 250,
              type: 'DEBIT',
              description: 'Groceries',
              date: '2026-12-15T10:00:00Z',
              category: { _id: 'c-1', label: 'Food' },
              sourceWallet: { _id: 'w-2', walletName: 'Cash Pocket', isVirtual: false }
            }
          ]
        });
      }
      return Promise.resolve({ success: true, data: [] });
    });
  });

  it('loads summary and history in parallel and displays wallets and transactions', async () => {
    render(
      <MemoryRouter>
        <ExpenseDashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(mockRequest).toHaveBeenCalledWith('/spending/summary');
      expect(mockRequest).toHaveBeenCalledWith('/spending/history/all');
    });

    expect(screen.getAllByText('Cash Pocket').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Groceries/i).length).toBeGreaterThan(0);
    expect(mockFetchWallets).toHaveBeenCalled();
  });
});
