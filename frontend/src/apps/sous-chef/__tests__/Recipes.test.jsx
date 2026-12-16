import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Recipes from '../pages/Recipes';

const mockRequest = vi.fn();

vi.mock('../../../shared/hooks/useApi', () => ({
  useApi: () => ({
    request: mockRequest,
    loading: false
  })
}));

vi.mock('../../../shared/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { name: 'Chef User', allowedApps: ['SOUS_CHEF'] },
    logout: vi.fn()
  })
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

const sampleRecipes = [
  {
    _id: 'rec-1',
    title: 'Paneer Tikka Masala',
    cuisine: 'Indian',
    courseType: 'Main Course',
    difficulty: 'Medium',
    baseServings: 4,
    prepTimeMinutes: 20,
    cookTimeMinutes: 25,
    dietaryFlags: { isVegetarian: true, isJain: false },
    ingredients: [{ name: 'Paneer', quantity: 250, unit: 'g' }],
    instructions: [{ stepNumber: 1, instruction: 'Cook paneer.' }],
    tags: ['dinner']
  },
  {
    _id: 'rec-2',
    title: 'Jain Dal Tadka',
    cuisine: 'Indian',
    courseType: 'Main Course',
    difficulty: 'Easy',
    baseServings: 4,
    prepTimeMinutes: 10,
    cookTimeMinutes: 20,
    dietaryFlags: { isVegetarian: true, isJain: true },
    ingredients: [{ name: 'Toor Dal', quantity: 1, unit: 'cup' }],
    instructions: [{ stepNumber: 1, instruction: 'Boil dal.' }],
    tags: ['comfort']
  }
];

describe('Recipes Page', () => {
  beforeEach(() => {
    mockRequest.mockReset();
    mockRequest.mockImplementation((url) => {
      if (url === '/recipes') {
        return Promise.resolve({ success: true, data: sampleRecipes });
      }
      return Promise.resolve({ success: true, data: [] });
    });
  });

  it('fetches and renders recipes on mount', async () => {
    render(
      <MemoryRouter>
        <Recipes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Paneer Tikka Masala')).toBeInTheDocument();
    });
    expect(screen.getByText('Jain Dal Tadka')).toBeInTheDocument();
    expect(mockRequest).toHaveBeenCalledWith('/recipes', 'GET');
  });

  it('filters recipes by search query', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Recipes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Paneer Tikka Masala')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search/i);
    await user.type(searchInput, 'Jain Dal');

    expect(screen.getByText('Jain Dal Tadka')).toBeInTheDocument();
    expect(screen.queryByText('Paneer Tikka Masala')).not.toBeInTheDocument();
  });
});
