import { useCallback, useState } from 'react';
import type { YouTubePlayer } from 'react-youtube';
import { DEFAULT_IS_LOOPING, DEFAULT_START_TIME } from '../constants/defaults';
import type { UsePlaybackStateReturn } from '../types/hooks';

export interface UsePlaybackStateInternalReturn extends UsePlaybackStateReturn {
  setPlayer: (player: YouTubePlayer | null) => void;
  setCurrentTime: (time: number) => void;
}

export function usePlaybackState(): UsePlaybackStateInternalReturn {
  const [player, setPlayer] = useState<YouTubePlayer | null>(null);
  const [currentTime, setCurrentTime] = useState(DEFAULT_START_TIME);
  const [isLooping, setIsLooping] = useState(DEFAULT_IS_LOOPING);

  const toggleLoop = useCallback(() => {
    setIsLooping((prev) => !prev);
  }, []);

  const handleSeekStart = useCallback((startTime: number) => {
    if (player) {
      player.seekTo(startTime, true);
    }
  }, [player]);

  return {
    player,
    currentTime,
    isLooping,
    toggleLoop,
    handleSeekStart,
    setPlayer,
    setCurrentTime,
  };
}
