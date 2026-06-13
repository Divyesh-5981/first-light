import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WellnessProvider } from '../../context/WellnessContext';
import { CheckIn } from './CheckIn';

function renderCheckIn() {
  return render(
    <WellnessProvider>
      <CheckIn />
    </WellnessProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

describe('CheckIn flow', () => {
  it('opens on the mood step', () => {
    renderCheckIn();
    expect(screen.getByText('Where are you right now?')).toBeInTheDocument();
  });

  it('keeps Continue disabled until a mood is chosen, then advances to energy & stress', async () => {
    const user = userEvent.setup();
    renderCheckIn();

    const continueBtn = screen.getByRole('button', { name: /continue/i });
    expect(continueBtn).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /determined/i }));
    expect(continueBtn).toBeEnabled();

    await user.click(continueBtn);
    expect(screen.getByText(/energy and stress/i)).toBeInTheDocument();
  });

  it('lets the exam focus be changed', async () => {
    const user = userEvent.setup();
    renderCheckIn();
    const upsc = screen.getByRole('button', { name: 'UPSC' });
    await user.click(upsc);
    expect(upsc).toHaveClass('text-marigold');
  });
});
