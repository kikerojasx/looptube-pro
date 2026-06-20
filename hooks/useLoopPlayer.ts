import { useCallback, useEffect, useRef } from 'react';
import type { YouTubePlayer } from 'react-youtube';
import { DEFAULT_END_TIME, DEFAULT_VIDEO_URL } from '../constants/defaults';
import { useLoopTiming } from './useLoopTiming';
import { usePlaybackState } from './usePlaybackState';
import { useVideoUrl } from './useVideoUrl';
import type { UseLoopPlayerReturn } from '../types/hooks';

export function useLoopPlayer(defaultVideoUrl: string = DEFAULT_VIDEO_URL): UseLoopPlayerReturn {
  const { url, videoId, handleUrlChange } = useVideoUrl(defaultVideoUrl);

  const {
    player,
    currentTime,
    isLooping,
    toggleLoop,
    handleSeekStart: seekStart,
    setPlayer,
    setCurrentTime,
  } = usePlaybackState();

  const currentTimeRef = useRef(currentTime);
  currentTimeRef.current = currentTime;

  const getCurrentTime = useCallback(() => currentTimeRef.current, []);
  const getPlayerDuration = useCallback(
    () => (player ? player.getDuration() : DEFAULT_END_TIME),
    [player]
  );

  const {
    startTime,
    endTime,
    startInput,
    endInput,
    handleSetStart,
    handleSetEnd,
    handleStartInputChange,
    handleEndInputChange,
    handleResetLoop,
    resetTiming,
    seedEndTime,
  } = useLoopTiming({ getCurrentTime, getPlayerDuration });

  const startTimeRef = useRef(startTime);
  startTimeRef.current = startTime;

  const endTimeRef = useRef(endTime);
  endTimeRef.current = endTime;

  const previousVideoIdRef = useRef<string | null>(null);
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    if (videoId && !isFirstRenderRef.current && previousVideoIdRef.current !== videoId) {
      resetTiming();
    }
    previousVideoIdRef.current = videoId;
    isFirstRenderRef.current = false;
  }, [videoId, resetTiming]);

  const handlePlayerReady = useCallback(
    (p: YouTubePlayer) => {
      setPlayer(p);
      const duration = p.getDuration();
      if (endTimeRef.current === DEFAULT_END_TIME && duration > 0) {
        seedEndTime(duration);
      }
    },
    [setPlayer, seedEndTime]
  );

  const handleSeekStart = useCallback(() => {
    seekStart(startTimeRef.current);
  }, [seekStart, startTimeRef]);

  const handleCurrentTimeChange = useCallback(
    (time: number) => setCurrentTime(time),
    [setCurrentTime]
  );

  return {
    url,
    videoId,
    startTime,
    endTime,
    startInput,
    endInput,
    currentTime,
    isLooping,
    player,
    handleCurrentTimeChange,
    handleUrlChange,
    handleStartInputChange,
    handleEndInputChange,
    handleSetStart,
    handleSetEnd,
    toggleLoop,
    handlePlayerReady,
    handleSeekStart,
    handleResetLoop,
  };
}
