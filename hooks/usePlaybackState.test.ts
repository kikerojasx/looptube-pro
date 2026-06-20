import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { YouTubePlayer } from 'react-youtube';
import { usePlaybackState } from './usePlaybackState';
import { DEFAULT_START_TIME, DEFAULT_IS_LOOPING } from '../constants/defaults';

describe('usePlaybackState', () => {
  it('initializes with player null, currentTime 0, and isLooping true', () => {
    const { result } = renderHook(() => usePlaybackState());

    expect(result.current.player).toBeNull();
    expect(result.current.currentTime).toBe(DEFAULT_START_TIME);
    expect(result.current.isLooping).toBe(DEFAULT_IS_LOOPING);
  });

  it('toggles isLooping on and off', () => {
    const { result } = renderHook(() => usePlaybackState());

    act(() => {
      result.current.toggleLoop();
    });
    expect(result.current.isLooping).toBe(false);

    act(() => {
      result.current.toggleLoop();
    });
    expect(result.current.isLooping).toBe(true);
  });

  it('calls player.seekTo when handleSeekStart has a player', () => {
    const player = { seekTo: vi.fn() };
    const { result } = renderHook(() => usePlaybackState());

    act(() => {
      result.current.setPlayer(player as unknown as YouTubePlayer);
    });

    act(() => {
      result.current.handleSeekStart(42);
    });

    expect(player.seekTo).toHaveBeenCalledWith(42, true);
  });

  it('is a no-op when handleSeekStart has no player', () => {
    const { result } = renderHook(() => usePlaybackState());

    expect(() =>
      act(() => {
        result.current.handleSeekStart(42);
      })
    ).not.toThrow();
    expect(result.current.player).toBeNull();
  });

  it('exposes working internal setPlayer and setCurrentTime setters', () => {
    const player = { seekTo: vi.fn() };
    const { result } = renderHook(() => usePlaybackState());

    act(() => {
      result.current.setPlayer(player as unknown as YouTubePlayer);
      result.current.setCurrentTime(77);
    });

    expect(result.current.player).toBe(player);
    expect(result.current.currentTime).toBe(77);
  });
});
