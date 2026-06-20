import { useCallback, useState } from 'react';
import type { ChangeEvent } from 'react';
import { formatTime, parseTime } from '../utils/videoUtils';
import {
  DEFAULT_END_TIME,
  DEFAULT_START_TIME,
  DEFAULT_TIME_INPUT,
} from '../constants/defaults';
import type { UseLoopTimingReturn } from '../types/hooks';

export interface UseLoopTimingOptions {
  getCurrentTime: () => number;
  getPlayerDuration: () => number;
}

export function useLoopTiming({
  getCurrentTime,
  getPlayerDuration,
}: UseLoopTimingOptions): UseLoopTimingReturn {
  const [startTime, setStartTime] = useState(DEFAULT_START_TIME);
  const [endTime, setEndTime] = useState(DEFAULT_END_TIME);
  const [startInput, setStartInput] = useState(DEFAULT_TIME_INPUT);
  const [endInput, setEndInput] = useState(DEFAULT_TIME_INPUT);

  const handleSetStart = useCallback(() => {
    const time = Math.floor(getCurrentTime());
    setStartTime(time);
    setStartInput(formatTime(time));
  }, [getCurrentTime]);

  const handleSetEnd = useCallback(() => {
    const time = Math.floor(getCurrentTime());
    if (time > startTime) {
      setEndTime(time);
      setEndInput(formatTime(time));
    }
  }, [getCurrentTime, startTime]);

  const handleStartInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setStartInput(value);
    setStartTime(parseTime(value));
  }, []);

  const handleEndInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEndInput(value);
    setEndTime(parseTime(value));
  }, []);

  const resetTiming = useCallback(() => {
    setStartTime(DEFAULT_START_TIME);
    setEndTime(DEFAULT_END_TIME);
    setStartInput(DEFAULT_TIME_INPUT);
    setEndInput(DEFAULT_TIME_INPUT);
  }, []);

  const seedEndTime = useCallback((duration: number) => {
    setEndTime(duration);
    setEndInput(formatTime(duration));
  }, []);

  const handleResetLoop = useCallback(() => {
    const duration = getPlayerDuration();
    setStartTime(DEFAULT_START_TIME);
    setEndTime(duration);
    setStartInput(DEFAULT_TIME_INPUT);
    setEndInput(formatTime(duration));
  }, [getPlayerDuration]);

  return {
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
  };
}
