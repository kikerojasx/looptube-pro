import React, { useEffect, useRef, useState, useCallback } from 'react';
import YouTube, { YouTubeEvent, YouTubePlayer } from 'react-youtube';
import { AlertCircle, Loader2 } from 'lucide-react';
import { PlayerProps } from '../types/player';
import { UI } from '../constants/ui';
import { YT_PLAYER_STATE_PLAYING } from '../constants/youtube';
import { LOOP_CHECK_INTERVAL_MS, LOOP_BUFFER_SECONDS } from '../constants/timing';

const Player: React.FC<PlayerProps> = ({ 
  videoId, 
  startTime, 
  endTime, 
  isLooping,
  onCurrentTimeChange,
  onPlayerReady
}) => {
  const playerRef = useRef<YouTubePlayer | null>(null);
  const loopIntervalRef = useRef<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const stopLoopCheck = useCallback(() => {
    if (loopIntervalRef.current) {
      clearInterval(loopIntervalRef.current);
      loopIntervalRef.current = null;
    }
  }, []);

  // Reset state and stop any active loop check when the video changes.
  // This ensures a stale error overlay or interval does not carry over.
  useEffect(() => {
    stopLoopCheck();
    playerRef.current = null;
    setError(null);
    setIsLoading(true);
  }, [videoId, stopLoopCheck]);

  // Clear interval on unmount
  useEffect(() => {
    return () => {
      if (loopIntervalRef.current) {
        window.clearInterval(loopIntervalRef.current);
      }
    };
  }, []);

  const handleReady = (event: YouTubeEvent) => {
    playerRef.current = event.target;
    setIsLoading(false);
    onPlayerReady(event.target);
    setError(null);
  };

  const handleError = () => {
    setIsLoading(false);
    setError(UI.ERROR_LOAD_FAILED);
  };

  const handleStateChange = (event: YouTubeEvent) => {
    if (event.data === YT_PLAYER_STATE_PLAYING) {
      startLoopCheck();
    } else {
      stopLoopCheck();
    }
  };

  const startLoopCheck = useCallback(() => {
    if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);

    loopIntervalRef.current = window.setInterval(() => {
      if (!playerRef.current) return;

      const currentTime = playerRef.current.getCurrentTime();
      onCurrentTimeChange(currentTime);

      if (isLooping && endTime > startTime) {
        // Add a small buffer (1s) to ensure we don't skip accidentally,
        // but strict enough to feel like a loop
        if (currentTime >= endTime || currentTime < startTime - LOOP_BUFFER_SECONDS) {
          playerRef.current.seekTo(startTime, true);
        }
      }
    }, LOOP_CHECK_INTERVAL_MS);
  }, [isLooping, startTime, endTime, onCurrentTimeChange]);

  // Re-run loop check logic if times change while playing
  useEffect(() => {
    if (playerRef.current && playerRef.current.getPlayerState() === YT_PLAYER_STATE_PLAYING) {
      startLoopCheck();
    }
  }, [startTime, endTime, isLooping, startLoopCheck]);

  const opts = {
    height: '100%',
    width: '100%',
    playerVars: {
      autoplay: 1,
      modestbranding: 1,
      rel: 0,
    },
  };

  return (
    <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative border border-zinc-800">
      {isLoading && !error && (
        <div data-testid="player-loading" className="absolute inset-0 flex items-center justify-center bg-zinc-900 z-10">
          <Loader2 className="w-10 h-10 text-red-500 animate-spin" />
        </div>
      )}
      
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 text-zinc-400 p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p>{error}</p>
        </div>
      ) : (
        <YouTube
          key={videoId}
          videoId={videoId}
          opts={opts}
          onReady={handleReady}
          onError={handleError}
          onStateChange={handleStateChange}
          className="w-full h-full"
        />
      )}
    </div>
  );
};

export default Player;