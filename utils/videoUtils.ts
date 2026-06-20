import { DEFAULT_TIME_INPUT } from '../constants/defaults';
import { SECONDS_PER_MINUTE, SECONDS_PER_HOUR } from '../constants/timing';

const pad = (n: number): string => n.toString().padStart(2, '0');

export const getYouTubeVideoId = (url: string): string | null => {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = trimmed.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export const formatTime = (seconds: number): string => {
  if (isNaN(seconds)) return DEFAULT_TIME_INPUT;
  const hrs = Math.floor(seconds / SECONDS_PER_HOUR);
  const mins = Math.floor((seconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const secs = Math.floor(seconds % SECONDS_PER_MINUTE);
  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
};

export const parseTime = (input: string): number => {
  const trimmed = input.trim();
  if (!trimmed) return 0;
  const parts = trimmed.split(':');

  // At most HH:MM:SS (3 segments)
  if (parts.length > 3) return 0;

  // Reject empty, non-numeric, or negative segments
  for (const part of parts) {
    const n = parseInt(part, 10);
    if (part === '' || isNaN(n) || n < 0) return 0;
  }

  const reversed = parts.reverse();
  let seconds = 0;

  if (reversed[0]) seconds += parseInt(reversed[0], 10);
  if (reversed[1]) seconds += parseInt(reversed[1], 10) * SECONDS_PER_MINUTE;
  if (reversed[2]) seconds += parseInt(reversed[2], 10) * SECONDS_PER_HOUR;

  return seconds;
};