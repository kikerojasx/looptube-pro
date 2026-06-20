import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { ChangeEvent } from 'react';
import { useLoopTiming } from './useLoopTiming';
import {
  DEFAULT_START_TIME,
  DEFAULT_END_TIME,
  DEFAULT_TIME_INPUT,
} from '../constants/defaults';

const createChangeEvent = (value: string): ChangeEvent<HTMLInputElement> =>
  ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

describe('useLoopTiming', () => {
  it('captures Math.floor(currentTime) on handleSetStart', () => {
    const getCurrentTime = vi.fn().mockReturnValue(12.5);
    const { result } = renderHook(() =>
      useLoopTiming({ getCurrentTime, getPlayerDuration: () => 300 })
    );

    act(() => {
      result.current.handleSetStart();
    });

    expect(result.current.startTime).toBe(12);
    expect(result.current.startInput).toBe('00:12');
  });

  it('captures end time only when greater than startTime', () => {
    const getCurrentTime = vi.fn().mockReturnValue(18.0);
    const { result } = renderHook(() =>
      useLoopTiming({ getCurrentTime, getPlayerDuration: () => 300 })
    );

    act(() => {
      result.current.handleSetStart();
    });
    expect(result.current.startTime).toBe(18);

    getCurrentTime.mockReturnValue(17.0);
    act(() => {
      result.current.handleSetEnd();
    });
    expect(result.current.endTime).toBe(DEFAULT_END_TIME);
    expect(result.current.endInput).toBe(DEFAULT_TIME_INPUT);

    getCurrentTime.mockReturnValue(25.0);
    act(() => {
      result.current.handleSetEnd();
    });
    expect(result.current.endTime).toBe(25);
    expect(result.current.endInput).toBe('00:25');
  });

  it('parses start and end input changes', () => {
    const { result } = renderHook(() =>
      useLoopTiming({ getCurrentTime: () => 0, getPlayerDuration: () => 300 })
    );

    act(() => {
      result.current.handleStartInputChange(createChangeEvent('01:30'));
    });
    expect(result.current.startTime).toBe(90);
    expect(result.current.startInput).toBe('01:30');

    act(() => {
      result.current.handleEndInputChange(createChangeEvent('02:45'));
    });
    expect(result.current.endTime).toBe(165);
    expect(result.current.endInput).toBe('02:45');
  });

  it('clears timing and falls back to player duration on handleResetLoop', () => {
    const getPlayerDuration = vi.fn().mockReturnValue(300);
    const getCurrentTime = vi.fn().mockReturnValue(10);
    const { result } = renderHook(() =>
      useLoopTiming({ getCurrentTime, getPlayerDuration })
    );

    act(() => {
      result.current.handleSetStart();
    });
    expect(result.current.startTime).toBe(10);

    getCurrentTime.mockReturnValue(20);
    act(() => {
      result.current.handleSetEnd();
    });
    expect(result.current.endTime).toBe(20);

    act(() => {
      result.current.handleResetLoop();
    });

    expect(result.current.startTime).toBe(DEFAULT_START_TIME);
    expect(result.current.startInput).toBe(DEFAULT_TIME_INPUT);
    expect(result.current.endTime).toBe(300);
    expect(result.current.endInput).toBe('05:00');
    expect(getPlayerDuration).toHaveBeenCalled();
  });

  it('falls back to DEFAULT_END_TIME when player duration is unavailable', () => {
    const getPlayerDuration = vi.fn().mockReturnValue(DEFAULT_END_TIME);
    const { result } = renderHook(() =>
      useLoopTiming({ getCurrentTime: () => 0, getPlayerDuration })
    );

    act(() => {
      result.current.handleStartInputChange(createChangeEvent('01:00'));
      result.current.handleEndInputChange(createChangeEvent('02:00'));
    });

    act(() => {
      result.current.handleResetLoop();
    });

    expect(result.current.endTime).toBe(DEFAULT_END_TIME);
    expect(result.current.endInput).toBe(DEFAULT_TIME_INPUT);
  });

  it('seeds endTime from a duration value', () => {
    const { result } = renderHook(() =>
      useLoopTiming({ getCurrentTime: () => 0, getPlayerDuration: () => 300 })
    );

    act(() => {
      result.current.seedEndTime(275);
    });

    expect(result.current.endTime).toBe(275);
    expect(result.current.endInput).toBe('04:35');
  });

  it('does nothing on handleSetEnd when time equals startTime', () => {
    const getCurrentTime = vi.fn().mockReturnValue(30);
    const { result } = renderHook(() =>
      useLoopTiming({ getCurrentTime, getPlayerDuration: () => 300 })
    );

    act(() => {
      result.current.handleSetStart();
    });
    expect(result.current.startTime).toBe(30);

    getCurrentTime.mockReturnValue(30);
    act(() => {
      result.current.handleSetEnd();
    });

    expect(result.current.endTime).toBe(DEFAULT_END_TIME);
    expect(result.current.endInput).toBe(DEFAULT_TIME_INPUT);
  });

  it('uses integer currentTime as-is in handleSetStart', () => {
    const getCurrentTime = vi.fn().mockReturnValue(30);
    const { result } = renderHook(() =>
      useLoopTiming({ getCurrentTime, getPlayerDuration: () => 300 })
    );

    act(() => {
      result.current.handleSetStart();
    });

    expect(result.current.startTime).toBe(30);
    expect(result.current.startInput).toBe('00:30');
  });
});
