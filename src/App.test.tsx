import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

describe('App', () => {
  it('mounts and shows the first-run hero when there is no data', () => {
    render(<App />);
    expect(screen.getByText(/Morning still comes\./i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /begin your first check-in/i })).toBeInTheDocument();
  });

  it('exposes the mindfulness entry point', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /open mindfulness mode/i })).toBeInTheDocument();
  });
});
