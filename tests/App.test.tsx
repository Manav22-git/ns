import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../src/app/App';

describe('App', () => {
  it('renders the studio with Install disabled until protocol is verified', () => {
    render(<App />);
    expect(screen.getByText('Noise Custom Watch Face Studio')).toBeInTheDocument();
    const installBtn = screen.getByRole('button', { name: /Install \(Disabled\)/i });
    expect(installBtn).toBeDisabled();
  });

  it('allows adding a text overlay and toggling theme', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '+ Label' }));
    expect(screen.getByRole('heading', { name: /Overlays \(3\)/i })).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /Switch to light theme/i });
    await user.click(themeBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
