import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ShowRaterHome from '../pages/ShowRaterHome';

const mockRequest = vi.fn();

vi.mock('../../../shared/hooks/useApi', () => ({
  useApi: () => ({
    request: mockRequest,
    loading: false
  })
}));

vi.mock('../../../shared/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { name: 'TV Fan', allowedApps: ['SHOW_RATER'] },
    logout: vi.fn()
  })
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

const sampleRatings = [
  {
    _id: 'rat-1',
    rating: 9.5,
    status: 'COMPLETED',
    isFavorite: true,
    updatedAt: '2026-12-15T10:00:00Z',
    show: {
      _id: 'show-1',
      title: 'Breaking Bad',
      type: 'TV_SERIES',
      genres: ['Crime', 'Drama'],
      releaseYear: 2008,
      totalSeasons: 5
    }
  },
  {
    _id: 'rat-2',
    rating: 8.8,
    status: 'COMPLETED',
    isFavorite: false,
    updatedAt: '2026-12-14T10:00:00Z',
    show: {
      _id: 'show-2',
      title: 'Mirzapur',
      type: 'TV_SERIES',
      genres: ['Indian', 'Crime'],
      releaseYear: 2018,
      totalSeasons: 3
    }
  },
  {
    _id: 'rat-3',
    rating: 9.2,
    status: 'WATCHING',
    isFavorite: false,
    updatedAt: '2026-12-13T10:00:00Z',
    show: {
      _id: 'show-3',
      title: 'Attack on Titan',
      type: 'ANIME',
      genres: ['Anime', 'Action'],
      releaseYear: 2013,
      totalSeasons: 4
    }
  }
];

describe('ShowRaterHome Page', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    mockRequest.mockImplementation((url) => {
      if (url.startsWith('/shows/ratings/my')) {
        return Promise.resolve({ success: true, data: sampleRatings });
      }
      if (url.includes('/favorite')) {
        return Promise.resolve({ success: true, isFavorite: true });
      }
      return Promise.resolve({ success: true, data: null });
    });
  });

  it('fetches ratings on mount and renders shows', async () => {
    render(
      <MemoryRouter>
        <ShowRaterHome />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Breaking Bad')).toBeInTheDocument();
    });
    expect(screen.getByText('Mirzapur')).toBeInTheDocument();
    expect(screen.getByText('Attack on Titan')).toBeInTheDocument();
    expect(mockRequest).toHaveBeenCalledWith('/shows/ratings/my?sort=-rating');
  });

  it('filters shows by search query', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ShowRaterHome />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Breaking Bad')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search/i);
    await user.type(searchInput, 'Mirzapur');

    expect(screen.getByText('Mirzapur')).toBeInTheDocument();
    expect(screen.queryByText('Breaking Bad')).not.toBeInTheDocument();
    expect(screen.queryByText('Attack on Titan')).not.toBeInTheDocument();
  });
});
