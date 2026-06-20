import type { ChangeEvent } from 'react';
import type { YouTubePlayer } from 'react-youtube';

export interface UseVideoUrlReturn {
  readonly url: string;
  readonly videoId: string | null;
  handleUrlChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export interface UseLoopTimingReturn {
  readonly startTime: number;
  readonly endTime: number;
  readonly startInput: string;
  readonly endInput: string;
  handleSetStart: () => void;
  handleSetEnd: () => void;
  handleStartInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleEndInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleResetLoop: () => void;
  resetTiming: () => void;
  seedEndTime: (duration: number) => void;
}

export interface UsePlaybackStateReturn {
  readonly currentTime: number;
  readonly isLooping: boolean;
  readonly player: YouTubePlayer | null;
  toggleLoop: () => void;
  handleSeekStart: (startTime: number) => void;
}

export interface UseLoopPlayerReturn
  extends UseVideoUrlReturn,
    Omit<UseLoopTimingReturn, 'resetTiming' | 'seedEndTime'>,
    Omit<UsePlaybackStateReturn, 'handleSeekStart'> {
  readonly handleCurrentTimeChange: (time: number) => void;
  handleSeekStart: () => void;
  handlePlayerReady: (player: YouTubePlayer) => void;
}
