/**
 * Test Utilities
 * Provides common test helpers and render wrappers
 */

import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';

/**
 * Render with all providers
 */
export function renderWithProviders(ui, options = {}) {
  function Wrapper({ children }) {
    return (
      <BrowserRouter>
        <AppProvider>
          {children}
        </AppProvider>
      </BrowserRouter>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}

/**
 * Render with just Router
 */
export function renderWithRouter(ui, options = {}) {
  function Wrapper({ children }) {
    return <BrowserRouter>{children}</BrowserRouter>;
  }

  return render(ui, { wrapper: Wrapper, ...options });
}

/**
 * Create mock API response
 */
export function createMockResponse(data, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(data),
  });
}

/**
 * Create mock error response
 */
export function createMockErrorResponse(message = 'Error', status = 500) {
  return Promise.resolve({
    ok: false,
    status,
    json: () => Promise.resolve({ detail: message }),
    statusText: message,
  });
}

/**
 * Wait for async operations
 */
export async function waitForAsync() {
  await new Promise(resolve => setTimeout(resolve, 0));
}

/**
 * Mock job data
 */
export const mockJobs = [
  {
    id: 'job-1',
    title: 'Senior Software Engineer',
    department: 'Engineering',
    location: 'San Francisco',
    stage: 'ACTIVE',
    employment_type: 'full_time',
    created_at: '2026-01-15T00:00:00Z',
    created_by: 'user-1',
    created_by_name: 'Test User',
    is_public_link_active: true,
    overview: 'Test overview',
    interviews_count: 5,
  },
  {
    id: 'job-2',
    title: 'Product Manager',
    department: 'Product',
    location: 'Remote',
    stage: 'DRAFT',
    employment_type: 'full_time',
    created_at: '2026-01-14T00:00:00Z',
    created_by: 'user-1',
    created_by_name: 'Test User',
    is_public_link_active: false,
    overview: 'Another overview',
    interviews_count: 0,
  },
];

/**
 * Mock candidate data
 */
export const mockCandidates = [
  {
    id: 'candidate-1',
    email: 'john@example.com',
    first_name: 'John',
    last_name: 'Doe',
    full_name: 'John Doe',
    current_company: 'Tech Corp',
    current_role: 'Software Engineer',
    location: 'San Francisco',
    source: 'direct',
    created_at: '2026-01-15T00:00:00Z',
  },
  {
    id: 'candidate-2',
    email: 'jane@example.com',
    first_name: 'Jane',
    last_name: 'Smith',
    full_name: 'Jane Smith',
    current_company: 'Startup Inc',
    current_role: 'Product Lead',
    location: 'Remote',
    source: 'referral',
    created_at: '2026-01-14T00:00:00Z',
  },
];

/**
 * Mock conversation data
 */
export const mockConversation = {
  id: 'conv-1',
  title: 'Test Conversation',
  context_type: 'general',
  is_active: true,
  turns: [
    {
      id: 'turn-1',
      sender: 'user',
      content: 'Hello',
      timestamp: '2026-01-15T00:00:00Z',
    },
    {
      id: 'turn-2',
      sender: 'assistant',
      content: 'Hi! How can I help you?',
      timestamp: '2026-01-15T00:00:01Z',
    },
  ],
};

// Re-export testing library utilities
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
