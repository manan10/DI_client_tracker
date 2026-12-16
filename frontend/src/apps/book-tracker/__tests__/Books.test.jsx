import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Books from '../pages/Books';

const mockRequest = vi.fn();

vi.mock('../../../shared/hooks/useApi', () => ({
  useApi: () => ({
    request: mockRequest,
    loading: false
  })
}));

vi.mock('../../../shared/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { name: 'Test User', allowedApps: ['BOOK_TRACKER'] },
    logout: vi.fn()
  })
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

const sampleEntries = [
  {
    _id: 'entry-1',
    status: 'READING',
    isFavorite: true,
    currentPage: 120,
    rating: 9,
    updatedAt: '2026-12-15T10:00:00Z',
    book: {
      _id: 'book-1',
      title: 'Dune',
      author: 'Frank Herbert',
      genre: 'Sci-Fi',
      difficulty: 7,
      difficultyTier: 'Advanced',
      goodreadsRating: 4.27,
      totalPages: 412
    }
  },
  {
    _id: 'entry-2',
    status: 'WISHLIST',
    isFavorite: false,
    currentPage: 0,
    rating: null,
    updatedAt: '2026-12-14T10:00:00Z',
    book: {
      _id: 'book-2',
      title: 'Project Hail Mary',
      author: 'Andy Weir',
      genre: 'Sci-Fi',
      difficulty: 4,
      difficultyTier: 'Medium',
      goodreadsRating: 4.51,
      totalPages: 496
    }
  },
  {
    _id: 'entry-3',
    status: 'READ',
    isFavorite: false,
    currentPage: 320,
    rating: 8.5,
    updatedAt: '2026-12-13T10:00:00Z',
    book: {
      _id: 'book-3',
      title: 'Atomic Habits',
      author: 'James Clear',
      genre: 'Self-Help',
      difficulty: 2,
      difficultyTier: 'Beginner',
      goodreadsRating: 4.35,
      totalPages: 320
    }
  }
];

describe('Books Page', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    mockRequest.mockImplementation((url) => {
      if (url === '/books/my') {
        return Promise.resolve({ success: true, data: sampleEntries });
      }
      if (url.startsWith('/books/stats')) {
        return Promise.resolve({
          success: true,
          data: {
            overview: { totalBooks: 3, read: 1, reading: 1, toRead: 0, wishlist: 1 },
            streak: { currentStreak: 2, longestStreak: 5, readToday: true }
          }
        });
      }
      return Promise.resolve({ success: true, data: null });
    });
  });

  it('fetches shelf and stats on mount and displays shelf books', async () => {
    render(
      <MemoryRouter>
        <Books />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Dune')).toBeInTheDocument();
    });

    expect(mockRequest).toHaveBeenCalledWith('/books/my', 'GET');
    expect(mockRequest).toHaveBeenCalledWith(
      expect.stringMatching(/^\/books\/stats\?todayKey=\d{4}-\d{2}-\d{2}$/),
      'GET'
    );
    // Default SHELF tab shows READING & TO_READ, not WISHLIST or READ
    expect(screen.queryByText('Project Hail Mary')).not.toBeInTheDocument();
  });

  it('switches tabs to show Wishlist and Read books', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Books />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Dune')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Wishlist/i }));
    expect(screen.getByText('Project Hail Mary')).toBeInTheDocument();
    expect(screen.queryByText('Dune')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Read\s*\d*$/i }));
    expect(screen.getByText('Atomic Habits')).toBeInTheDocument();
  });

  it('filters books by search query', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Books />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Dune')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/find a volume or author/i);
    await user.type(searchInput, 'nonexistent-book-xyz');
    expect(screen.queryByText('Dune')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'Frank Herbert');
    expect(screen.getByText('Dune')).toBeInTheDocument();
  });
});
