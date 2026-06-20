import { describe, it, expect } from 'vitest';
import { getYouTubeVideoId, formatTime, parseTime } from '../utils/videoUtils';
import { DEFAULT_TIME_INPUT } from '../constants/defaults';

describe('getYouTubeVideoId', () => {
  const videoId = 'XQ785cVTFJM';

  it('returns null for empty input', () => {
    expect(getYouTubeVideoId('')).toBeNull();
  });

  it('returns null for whitespace-only input', () => {
    expect(getYouTubeVideoId('   ')).toBeNull();
  });

  it('returns null for non-matching input', () => {
    expect(getYouTubeVideoId('not a url')).toBeNull();
  });

  it('parses youtube.com/watch?v= form', () => {
    expect(getYouTubeVideoId(`https://www.youtube.com/watch?v=${videoId}`)).toBe(videoId);
  });

  it('parses youtu.be/ form', () => {
    expect(getYouTubeVideoId(`https://youtu.be/${videoId}`)).toBe(videoId);
  });

  it('parses embed/ form', () => {
    expect(getYouTubeVideoId(`https://www.youtube.com/embed/${videoId}`)).toBe(videoId);
  });

  it('parses v/ form', () => {
    expect(getYouTubeVideoId(`https://www.youtube.com/v/${videoId}`)).toBe(videoId);
  });

  it('parses u/\w/ form', () => {
    expect(getYouTubeVideoId(`https://www.youtube.com/u/s/${videoId}`)).toBe(videoId);
  });

  it('parses &v= form', () => {
    expect(getYouTubeVideoId(`https://www.youtube.com/watch?feature=share&v=${videoId}`)).toBe(videoId);
  });

  it('trims surrounding whitespace', () => {
    expect(getYouTubeVideoId(`  https://www.youtube.com/watch?v=${videoId}  `)).toBe(videoId);
  });

  it('rejects ids that are not 11 characters', () => {
    expect(getYouTubeVideoId('https://www.youtube.com/watch?v=short')).toBeNull();
  });
});

describe('formatTime', () => {
  it('formats seconds as MM:SS', () => {
    expect(formatTime(5)).toBe('00:05');
  });

  it('returns DEFAULT_TIME_INPUT for NaN', () => {
    expect(formatTime(NaN)).toBe(DEFAULT_TIME_INPUT);
  });

  it('includes hours when non-zero', () => {
    expect(formatTime(3725)).toBe('01:02:05');
  });

  it('formats zero seconds', () => {
    expect(formatTime(0)).toBe(DEFAULT_TIME_INPUT);
  });
});

describe('parseTime', () => {
  it('returns 0 for empty string', () => {
    expect(parseTime('')).toBe(0);
  });

  it('returns 0 for whitespace-only string', () => {
    expect(parseTime('   ')).toBe(0);
  });

  it('returns 0 for non-numeric segments without throwing', () => {
    expect(parseTime('ab:cd')).toBe(0);
  });

  it('parses seconds', () => {
    expect(parseTime('45')).toBe(45);
  });

  it('parses MM:SS', () => {
    expect(parseTime('01:30')).toBe(90);
  });

  it('parses HH:MM:SS', () => {
    expect(parseTime('01:02:03')).toBe(3723);
  });

  it('returns 0 for partially invalid input', () => {
    expect(parseTime('12:ab')).toBe(0);
  });
});
