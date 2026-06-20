import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { useEffect } from 'react';
import Player from './Player';
import { LOOP_CHECK_INTERVAL_MS } from '../constants/timing';
import { YT_PLAYER_STATE_PLAYING } from '../constants/youtube';
import { UI } from '../constants/ui';

const createMockPlayer = (getCurrentTime = vi.fn().mockReturnValue(0)) => ({
  seekTo: vi.fn(),
  getDuration: vi.fn().mockReturnValue(300),
  getCurrentTime,
  getPlayerState: vi.fn().mockReturnValue(YT_PLAYER_STATE_PLAYING),
});

let lastMockPlayer = createMockPlayer();
let shouldError = false;
let readyPromise: Promise<void> | null = null;
let resolveReady: (() => void) | null = null;

function deferReady() {
  readyPromise = new Promise((resolve) => {
    resolveReady = resolve;
  });
}

function flushReady() {
  resolveReady?.();
}

vi.mock('react-youtube', () => ({
  default: function MockYouTube({ onReady, onError, onStateChange }: { onReady?: (event: { target: typeof lastMockPlayer }) => void; onError?: () => void; onStateChange?: (event: { data: number }) => void }) {
    useEffect(() => {
      if (shouldError) {
        setTimeout(() => {
          onError?.();
        }, 0);
      } else if (readyPromise) {
        readyPromise.then(() => {
          onReady?.({ target: lastMockPlayer });
          // Immediately transition to PLAYING so the loop check starts
          onStateChange?.({ data: YT_PLAYER_STATE_PLAYING });
        });
      } else {
        setTimeout(() => {
          onReady?.({ target: lastMockPlayer });
          // Immediately transition to PLAYING so the loop check starts
          onStateChange?.({ data: YT_PLAYER_STATE_PLAYING });
        }, 0);
      }
    }, []);
    return <div data-testid="mock-youtube" />;
  },
}));

describe('Player loop behavior', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    shouldError = false;
    readyPromise = null;
    resolveReady = null;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('seeks back to startTime when currentTime reaches endTime', async () => {
    const startTime = 10;
    const endTime = 20;
    let currentTime = 15;

    lastMockPlayer = createMockPlayer(vi.fn().mockImplementation(() => currentTime));

    const onCurrentTimeChange = vi.fn();
    render(
      <Player
        videoId="XQ785cVTFJM"
        startTime={startTime}
        endTime={endTime}
        isLooping={true}
        onCurrentTimeChange={onCurrentTimeChange}
        onPlayerReady={vi.fn()}
      />
    );

    await screen.findByTestId('mock-youtube');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(LOOP_CHECK_INTERVAL_MS * 2);
    });

    // Player is inside the loop window — no seek yet
    expect(lastMockPlayer.seekTo).not.toHaveBeenCalled();

    // Simulate playback crossing the end boundary
    currentTime = endTime + 0.5;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(LOOP_CHECK_INTERVAL_MS * 2);
    });

    await waitFor(() => {
      expect(lastMockPlayer.seekTo).toHaveBeenCalledWith(startTime, true);
    });
  });

  it('does not seek when looping is disabled', async () => {
    const startTime = 10;
    const endTime = 20;
    let currentTime = endTime + 1;

    lastMockPlayer = createMockPlayer(vi.fn().mockImplementation(() => currentTime));

    render(
      <Player
        videoId="XQ785cVTFJM"
        startTime={startTime}
        endTime={endTime}
        isLooping={false}
        onCurrentTimeChange={vi.fn()}
        onPlayerReady={vi.fn()}
      />
    );

    await screen.findByTestId('mock-youtube');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(LOOP_CHECK_INTERVAL_MS * 3);
    });

    expect(lastMockPlayer.seekTo).not.toHaveBeenCalled();
  });

  it('does not seek while currentTime is inside the loop window', async () => {
    const startTime = 10;
    const endTime = 20;
    let currentTime = 12;

    lastMockPlayer = createMockPlayer(vi.fn().mockImplementation(() => currentTime));

    render(
      <Player
        videoId="XQ785cVTFJM"
        startTime={startTime}
        endTime={endTime}
        isLooping={true}
        onCurrentTimeChange={vi.fn()}
        onPlayerReady={vi.fn()}
      />
    );

    await screen.findByTestId('mock-youtube');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(LOOP_CHECK_INTERVAL_MS * 3);
    });

    expect(lastMockPlayer.seekTo).not.toHaveBeenCalled();
  });

  it('clears error state and remounts player when videoId changes after error', async () => {
    shouldError = true;
    const onCurrentTimeChange = vi.fn();

    const { rerender } = render(
      <Player
        videoId="XQ785cVTFJM"
        startTime={0}
        endTime={0}
        isLooping={false}
        onCurrentTimeChange={onCurrentTimeChange}
        onPlayerReady={vi.fn()}
      />
    );

    expect(await screen.findByText(UI.ERROR_LOAD_FAILED)).toBeInTheDocument();

    shouldError = false;
    rerender(
      <Player
        videoId="dQw4w9WgXcQ"
        startTime={0}
        endTime={0}
        isLooping={false}
        onCurrentTimeChange={onCurrentTimeChange}
        onPlayerReady={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.queryByText(UI.ERROR_LOAD_FAILED)).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('mock-youtube')).toBeInTheDocument();

    // After recovery, the loop check should resume on the new player
    await act(async () => {
      await vi.advanceTimersByTimeAsync(LOOP_CHECK_INTERVAL_MS * 2);
    });
    expect(onCurrentTimeChange).toHaveBeenCalled();
  });

  it('transitions to a new valid videoId without showing an error', async () => {
    const onCurrentTimeChange = vi.fn();
    const { rerender } = render(
      <Player
        videoId="XQ785cVTFJM"
        startTime={0}
        endTime={0}
        isLooping={false}
        onCurrentTimeChange={onCurrentTimeChange}
        onPlayerReady={vi.fn()}
      />
    );

    await screen.findByTestId('mock-youtube');
    expect(screen.queryByText(UI.ERROR_LOAD_FAILED)).not.toBeInTheDocument();

    rerender(
      <Player
        videoId="dQw4w9WgXcQ"
        startTime={0}
        endTime={0}
        isLooping={false}
        onCurrentTimeChange={onCurrentTimeChange}
        onPlayerReady={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('mock-youtube')).toBeInTheDocument();
    });
    expect(screen.queryByText(UI.ERROR_LOAD_FAILED)).not.toBeInTheDocument();

    // After the transition, the loop check should restart on the new player
    await act(async () => {
      await vi.advanceTimersByTimeAsync(LOOP_CHECK_INTERVAL_MS * 2);
    });
    expect(onCurrentTimeChange).toHaveBeenCalled();
  });

  it('shows loading indicator during videoId transition before onReady fires', async () => {
    const { rerender } = render(
      <Player
        videoId="XQ785cVTFJM"
        startTime={0}
        endTime={0}
        isLooping={false}
        onCurrentTimeChange={vi.fn()}
        onPlayerReady={vi.fn()}
      />
    );

    await screen.findByTestId('mock-youtube');
    // Advance timers to fire the async onReady from the first mount
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    await waitFor(() => {
      expect(screen.queryByTestId('player-loading')).not.toBeInTheDocument();
    });

    // Defer the next mount's ready callback so we can inspect the loading state.
    deferReady();
    rerender(
      <Player
        videoId="dQw4w9WgXcQ"
        startTime={0}
        endTime={0}
        isLooping={false}
        onCurrentTimeChange={vi.fn()}
        onPlayerReady={vi.fn()}
      />
    );

    // Loading indicator should be visible before the new player calls onReady.
    expect(screen.getByTestId('player-loading')).toBeInTheDocument();
    expect(screen.queryByText(UI.ERROR_LOAD_FAILED)).not.toBeInTheDocument();

    // Resolve ready and confirm loading clears.
    await act(async () => {
      flushReady();
      await readyPromise;
    });

    await waitFor(() => {
      expect(screen.queryByTestId('player-loading')).not.toBeInTheDocument();
    });
  });
});
