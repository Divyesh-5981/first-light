import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MentalScoreRing } from './MentalScoreRing';

describe('MentalScoreRing (Dawn Dial)', () => {
  it('renders the rounded score', () => {
    render(<MentalScoreRing score={72.6} />);
    expect(screen.getByText('73')).toBeInTheDocument();
  });

  it('labels a high score as first light', () => {
    render(<MentalScoreRing score={88} />);
    expect(screen.getByText('First light')).toBeInTheDocument();
  });

  it('labels a low score as the long night', () => {
    render(<MentalScoreRing score={12} />);
    expect(screen.getByText('The long night')).toBeInTheDocument();
  });

  it('clamps out-of-range scores', () => {
    render(<MentalScoreRing score={140} />);
    expect(screen.getByText('100')).toBeInTheDocument();
  });
});
