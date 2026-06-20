import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { ChangeEvent } from 'react';
import type { YouTubePlayer } from 'react-youtube';
import { useLoopPlayer } from './useLoopPlayer';
import {
  DEFAULT_START_TIME,
  DEFAULT_END_TIME,
  DEFAULT_TIME_INPUT,
  DEFAULT_VIDEO_URL,
} from '../constants/defaults';

const createChangeEvent = (value: string): ChangeEvent<HTMLInputElement> =>
  ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

const createMockPlayer = (duration = 300) => ({
  getDuration: vi.fn().mockReturnValue(duration),
  seekTo: vi.fn(),
});

describe('useLoopPlayer', () => {
  it('exposes exactly the 19 public fields and no internal methods', () => {
    const { result } = renderHook(() => useLoopPlayer());

    const keys = Object.keys(result.current).sort();
    expect(keys).toEqual([
      'currentTime',
      'endInput',
      'endTime',
      'handleCurrentTimeChange',
      'handleEndInputChange',
      'handlePlayerReady',
      'handleResetLoop',
      'handleSeekStart',
      'handleSetEnd',
      'handleSetStart',
      'handleStartInputChange',
      'handleUrlChange',
      'isLooping',
      'player',
      'startInput',
      'startTime',
      'toggleLoop',
      'url',
      'videoId',
    ]);
    expect(result.current.player).toBeNull();
  });

  it('does not reset timing on the initial mount', () => {
    const { result } = renderHook(() => useLoopPlayer());

    expect(result.current.startTime).toBe(DEFAULT_START_TIME);
    expect(result.current.endTime).toBe(DEFAULT_END_TIME);
    expect(result.current.startInput).toBe(DEFAULT_TIME_INPUT);
    expect(result.current.endInput).toBe(DEFAULT_TIME_INPUT);
  });

  it('sets currentTime when handleCurrentTimeChange is called', () => {
    const { result } = renderHook(() => useLoopPlayer());

    act(() => {
      result.current.handleCurrentTimeChange(42);
    });

    expect(result.current.currentTime).toBe(42);
  });

  it('resets timing when the URL changes to a new valid videoId', () => {
    const { result } = renderHook(() => useLoopPlayer());

    act(() => {
      result.current.handleStartInputChange(createChangeEvent('01:00'));
      result.current.handleEndInputChange(createChangeEvent('02:00'));
    });
    expect(result.current.startTime).toBe(60);
    expect(result.current.endTime).toBe(120);

    act(() => {
      result.current.handleUrlChange(
        createChangeEvent('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
      );
    });

    expect(result.current.videoId).toBe('dQw4w9WgXcQ');
    expect(result.current.startTime).toBe(DEFAULT_START_TIME);
    expect(result.current.endTime).toBe(DEFAULT_END_TIME);
    expect(result.current.startInput).toBe(DEFAULT_TIME_INPUT);
    expect(result.current.endInput).toBe(DEFAULT_TIME_INPUT);
  });

  it('seeds endTime on player ready when endTime is default and duration > 0', () => {
    const { result } = renderHook(() => useLoopPlayer());
    const player = createMockPlayer(300);

    act(() => {
      result.current.handlePlayerReady(player as unknown as YouTubePlayer);
    });

    expect(result.current.endTime).toBe(300);
    expect(result.current.endInput).toBe('05:00');
    expect(result.current.player).toBe(player);
  });

  it('does not seed endTime when it is already set', () => {
    const { result } = renderHook(() => useLoopPlayer());

    act(() => {
      result.current.handleEndInputChange(createChangeEvent('02:00'));
    });
    expect(result.current.endTime).toBe(120);

    const player = createMockPlayer(300);
    act(() => {
      result.current.handlePlayerReady(player as unknown as YouTubePlayer);
    });

    expect(result.current.endTime).toBe(120);
    expect(result.current.endInput).toBe('02:00');
  });

  it('does not seed endTime when player duration is 0', () => {
    const { result } = renderHook(() => useLoopPlayer());
    const player = createMockPlayer(0);

    act(() => {
      result.current.handlePlayerReady(player as unknown as YouTubePlayer);
    });

    expect(result.current.endTime).toBe(DEFAULT_END_TIME);
  });

  it('seeks to startTime when handleSeekStart is called', () => {
    const { result } = renderHook(() => useLoopPlayer());
    const player = createMockPlayer(300);

    act(() => {
      result.current.handlePlayerReady(player as unknown as YouTubePlayer);
      result.current.handleCurrentTimeChange(25);
    });

    act(() => {
      result.current.handleSetStart();
    });

    act(() => {
      result.current.handleSeekStart();
    });

    expect(player.seekTo).toHaveBeenCalledWith(25, true);
  });

  it('does not reset timing when URL changes to the same videoId', () => {
    const { result } = renderHook(() => useLoopPlayer());

    act(() => {
      result.current.handleStartInputChange(createChangeEvent('01:00'));
      result.current.handleEndInputChange(createChangeEvent('02:00'));
    });
    expect(result.current.startTime).toBe(60);
    expect(result.current.endTime).toBe(120);

    act(() => {
      result.current.handleUrlChange(
        createChangeEvent('https://youtu.be/XQ785cVTFJM')
      );
    });

    expect(result.current.videoId).toBe('XQ785cVTFJM');
    expect(result.current.startTime).toBe(60);
    expect(result.current.endTime).toBe(120);
    expect(result.current.startInput).toBe('01:00');
    expect(result.current.endInput).toBe('02:00');
  });

  it('clears timing but preserves url and videoId on handleResetLoop', () => {
    const { result } = renderHook(() => useLoopPlayer());
    const player = createMockPlayer(300);

    act(() => {
      result.current.handlePlayerReady(player as unknown as YouTubePlayer);
      result.current.handleStartInputChange(createChangeEvent('01:00'));
      result.current.handleEndInputChange(createChangeEvent('02:00'));
    });

    expect(result.current.url).toBe(DEFAULT_VIDEO_URL);
    expect(result.current.videoId).toBe('XQ785cVTFJM');
    expect(result.current.startTime).toBe(60);
    expect(result.current.endTime).toBe(120);

    act(() => {
      result.current.handleResetLoop();
    });

    expect(result.current.url).toBe(DEFAULT_VIDEO_URL);
    expect(result.current.videoId).toBe('XQ785cVTFJM');
    expect(result.current.startTime).toBe(DEFAULT_START_TIME);
    expect(result.current.endTime).toBe(300);
    expect(result.current.startInput).toBe(DEFAULT_TIME_INPUT);
  });
});
