import { YouTubePlayer } from "react-youtube";

export interface PlayerProps {
  videoId: string;
  startTime: number;
  endTime: number;
  isLooping: boolean;
  onCurrentTimeChange: (time: number) => void;
  onPlayerReady: (player: YouTubePlayer) => void;
}
