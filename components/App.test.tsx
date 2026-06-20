import { vi, describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import App from '../App';
import { UI } from '../constants/ui';
import { YT_PLAYER_STATE_PLAYING } from '../constants/youtube';

const mockPlayer = {
  seekTo: vi.fn(),
  getDuration: vi.fn().mockReturnValue(300),
  getCurrentTime: vi.fn().mockReturnValue(0),
  getPlayerState: vi.fn().mockReturnValue(YT_PLAYER_STATE_PLAYING),
};

let shouldError = false;

vi.mock('react-youtube', () => ({
  default: function MockYouTube({ videoId, onReady, onError }: { videoId?: string; onReady?: (event: { target: typeof mockPlayer }) => void; onError?: () => void }) {
    useEffect(() => {
      if (shouldError) {
        setTimeout(() => {
          onError?.();
        }, 0);
      } else {
        setTimeout(() => {
          onReady?.({ target: mockPlayer });
        }, 0);
      }
    }, []);
    return <div data-testid="mock-youtube" data-video-id={videoId} />;
  },
}));

beforeEach(() => {
  shouldError = false;
  vi.clearAllMocks();
});

describe('App', () => {
  it('renders all primary Spanish UI strings from constants/ui.ts', async () => {
    render(<App />);

    // Wait for the mock YouTube iframe to become ready and render the player chrome
    await screen.findByTestId('mock-youtube');

    // Default state shows "Loop Activado"
    expect(screen.getByText(UI.LOOP_ON)).toBeInTheDocument();

    // Clear the URL input so the empty-state message becomes visible
    const urlInput = screen.getByPlaceholderText(UI.PLACEHOLDER_URL);
    fireEvent.change(urlInput, { target: { value: '' } });

    // Toggle looping off so the "Loop Desactivado" label becomes visible
    const loopButton = screen.getByText(UI.LOOP_ON);
    fireEvent.click(loopButton);

    const verified = new Set<string>();
    verified.add(UI.LOOP_ON);

    Object.values(UI).forEach((text) => {
      // Already verified above; the mutually exclusive loop-off state is now visible
      if (text === UI.LOOP_ON) return;
      // The error string is only visible in the error-state Player; covered in Player.test.tsx
      if (text === UI.ERROR_LOAD_FAILED) return;

      // Placeholder text lives in the placeholder attribute, not as rendered text
      if (text === UI.PLACEHOLDER_URL) {
        expect(screen.getByPlaceholderText(text)).toBeInTheDocument();
      } else if (text === UI.ACTION_CAPTURE_TITLE) {
        // Title text is rendered as a tooltip attribute on the capture buttons (two of them)
        expect(screen.getAllByTitle(text).length).toBeGreaterThanOrEqual(1);
      } else {
        // Some labels (e.g. "Capturar") appear in multiple buttons, so allow multiple matches
        expect(screen.getAllByText(text).length).toBeGreaterThanOrEqual(1);
      }
      verified.add(text);
    });

    // Sanity check: every non-error UI constant was verified
    expect(verified.size).toBe(Object.values(UI).length - 1);
  });

  it('renders the load-failed Spanish error string when the player errors', async () => {
    shouldError = true;
    render(<App />);

    expect(await screen.findByText(UI.ERROR_LOAD_FAILED)).toBeInTheDocument();
  });

  it('recovers from error state when user submits valid URL after error', async () => {
    shouldError = true;
    render(<App />);

    expect(await screen.findByText(UI.ERROR_LOAD_FAILED)).toBeInTheDocument();

    shouldError = false;
    const urlInput = screen.getByPlaceholderText(UI.PLACEHOLDER_URL);
    fireEvent.change(urlInput, { target: { value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' } });

    await waitFor(() => {
      expect(screen.queryByText(UI.ERROR_LOAD_FAILED)).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('mock-youtube')).toBeInTheDocument();
  });

  it('loads with the new default video and no error overlay on first run', async () => {
    render(<App />);

    const player = await screen.findByTestId('mock-youtube');
    expect(player).toHaveAttribute('data-video-id', 'XQ785cVTFJM');
    expect(screen.queryByText(UI.ERROR_LOAD_FAILED)).not.toBeInTheDocument();
  });
});
