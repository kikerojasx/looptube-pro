import { useCallback, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { getYouTubeVideoId } from '../utils/videoUtils';
import { DEFAULT_VIDEO_URL } from '../constants/defaults';
import type { UseVideoUrlReturn } from '../types/hooks';

export function useVideoUrl(defaultVideoUrl: string = DEFAULT_VIDEO_URL): UseVideoUrlReturn {
  const [url, setUrl] = useState(() => defaultVideoUrl);
  const [videoId, setVideoId] = useState<string | null>(() => getYouTubeVideoId(defaultVideoUrl));

  const videoIdRef = useRef(videoId);
  videoIdRef.current = videoId;

  const handleUrlChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const newUrl = e.target.value;
    setUrl(newUrl);

    const id = getYouTubeVideoId(newUrl);
    setVideoId((prev) => {
      if (id !== prev) return id;
      return prev;
    });
  }, []);

  return {
    url,
    videoId,
    handleUrlChange,
  };
}
