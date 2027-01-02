import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from '../../../components/auth/LoginPage';
import api from '../../../services/axiosConfig';

const login = vi.fn();

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ login }),
}));

function submitLogin() {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  );
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'testuser' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } });
  // The footer also has a Login button; the first one submits the form
  fireEvent.click(screen.getAllByRole('button', { name: 'Login' })[0]);
}

describe('LoginPage waiting message', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    login.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('appears only after 3 seconds and disappears when the login fails', async () => {
    let fail: (error: Error) => void = () => {};
    login.mockReturnValue(new Promise((_, reject) => { fail = reject; }));
    submitLogin();

    await act(async () => { vi.advanceTimersByTime(2999); });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    await act(async () => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole('status')).toHaveTextContent('The server is starting up');

    await act(async () => { fail(new Error('Invalid username or password')); });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText('Invalid username or password')).toBeInTheDocument();
  });

  it('does not appear when the login answers quickly', async () => {
    login.mockRejectedValue(new Error('Invalid username or password'));
    submitLogin();

    await act(async () => { vi.advanceTimersByTime(10000); });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('API client', () => {
  it('waits up to 60 seconds so a sleeping server can wake up', () => {
    expect(api.defaults.timeout).toBe(60000);
  });
});
