import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { ChangeEvent } from 'react';
import { useVideoUrl } from './useVideoUrl';
import { DEFAULT_VIDEO_URL } from '../constants/defaults';

const createChangeEvent = (value: string): ChangeEvent<HTMLInputElement> =>
  ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

describe('useVideoUrl', () => {
  it('initializes url and videoId from the default URL', () => {
    const { result } = renderHook(() => useVideoUrl());

    expect(result.current.url).toBe(DEFAULT_VIDEO_URL);
    expect(result.current.videoId).toBe('XQ785cVTFJM');
  });

  it('initializes with a provided default URL', () => {
    const customUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    const { result } = renderHook(() => useVideoUrl(customUrl));

    expect(result.current.url).toBe(customUrl);
    expect(result.current.videoId).toBe('dQw4w9WgXcQ');
  });

  it('derives a new videoId when the URL changes', () => {
    const { result } = renderHook(() => useVideoUrl());

    act(() => {
      result.current.handleUrlChange(
        createChangeEvent('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
      );
    });

    expect(result.current.url).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(result.current.videoId).toBe('dQw4w9WgXcQ');
  });

  it('yields null videoId for an invalid URL', () => {
    const { result } = renderHook(() => useVideoUrl());

    act(() => {
      result.current.handleUrlChange(createChangeEvent('not-a-youtube-url'));
    });

    expect(result.current.url).toBe('not-a-youtube-url');
    expect(result.current.videoId).toBeNull();
  });

  it('yields null videoId for an empty URL', () => {
    const { result } = renderHook(() => useVideoUrl());

    act(() => {
      result.current.handleUrlChange(createChangeEvent(''));
    });

    expect(result.current.url).toBe('');
    expect(result.current.videoId).toBeNull();
  });
});
