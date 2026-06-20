import React, { useState, useEffect } from 'react';
import { 
  RotateCw, 
  Link as LinkIcon, 
  Clock, 
  SkipBack, 
  Youtube,
  Settings2
} from 'lucide-react';
import Player from './components/Player';
import ControlInput from './components/ControlInput';
import { getYouTubeVideoId, formatTime, parseTime } from './utils/videoUtils';
import { DEFAULT_VIDEO_URL, DEFAULT_START_TIME, DEFAULT_END_TIME, DEFAULT_TIME_INPUT, DEFAULT_IS_LOOPING } from './constants/defaults';
import { UI } from './constants/ui';
import { YouTubePlayer } from 'react-youtube';

function App() {
  const [url, setUrl] = useState('');
  const [videoId, setVideoId] = useState<string | null>(null);
  
  const [startTime, setStartTime] = useState<number>(DEFAULT_START_TIME);
  const [endTime, setEndTime] = useState<number>(DEFAULT_END_TIME);
  
  const [startInput, setStartInput] = useState(DEFAULT_TIME_INPUT);
  const [endInput, setEndInput] = useState(DEFAULT_TIME_INPUT);
  
  const [currentTime, setCurrentTime] = useState(DEFAULT_START_TIME);
  const [isLooping, setIsLooping] = useState(DEFAULT_IS_LOOPING);
  const [player, setPlayer] = useState<YouTubePlayer | null>(null);

  // Initialize with a default video
  useEffect(() => {
    const defaultUrl = DEFAULT_VIDEO_URL;
    setUrl(defaultUrl);
    const id = getYouTubeVideoId(defaultUrl);
    if (id) setVideoId(id);
  }, []);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newUrl = e.target.value;
    setUrl(newUrl);
    const id = getYouTubeVideoId(newUrl);
    
    // Only update if the ID has actually changed (or became null)
    if (id !== videoId) {
      setVideoId(id);
      
      // If we found a new valid ID, reset the controls
      if (id) {
        setStartTime(DEFAULT_START_TIME);
        setEndTime(DEFAULT_END_TIME); // Will set to video duration when loaded usually, but 0 indicates 'not set'
        setStartInput(DEFAULT_TIME_INPUT);
        setEndInput(DEFAULT_TIME_INPUT);
      }
    }
  };

  const handleSetStart = () => {
    const time = Math.floor(currentTime);
    setStartTime(time);
    setStartInput(formatTime(time));
  };

  const handleSetEnd = () => {
    const time = Math.floor(currentTime);
    if (time > startTime) {
      setEndTime(time);
      setEndInput(formatTime(time));
    }
  };

  const handleStartInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStartInput(e.target.value);
    const seconds = parseTime(e.target.value);
    setStartTime(seconds);
  };

  const handleEndInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEndInput(e.target.value);
    const seconds = parseTime(e.target.value);
    setEndTime(seconds);
  };

  const toggleLoop = () => {
    setIsLooping(!isLooping);
  };

  const handleSeekStart = () => {
    if (player) {
      player.seekTo(startTime, true);
    }
  };

  const handlePlayerReady = (p: YouTubePlayer) => {
    setPlayer(p);
    // If end time is 0, set it to duration by default initially? 
    // Or just let it play. Let's default end time to duration if 0.
    const duration = p.getDuration();
    if (endTime === 0 && duration > 0) {
      setEndTime(duration);
      setEndInput(formatTime(duration));
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans p-4 md:p-8 flex flex-col items-center">
      
      {/* Header */}
      <header className="w-full max-w-5xl flex items-center justify-between mb-8 pb-6 border-b border-zinc-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/20">
            <Youtube className="text-white fill-current w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">LoopTube<span className="text-red-500">Pro</span></h1>
            <p className="text-xs text-zinc-500 font-medium">{UI.HEADER_TAGLINE}</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-sm text-zinc-500">
          <span className="flex items-center gap-1.5"><Settings2 className="w-4 h-4" /> {UI.APP_VERSION}</span>
        </div>
      </header>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Player Area */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* URL Input */}
          <div className="bg-zinc-900/50 p-1.5 rounded-xl border border-zinc-800/50">
            <ControlInput
              label={UI.LABEL_URL}
              value={url}
              onChange={handleUrlChange}
              placeholder={UI.PLACEHOLDER_URL}
              icon={<LinkIcon className="w-4 h-4" />}
              className="w-full"
            />
          </div>

          {/* Video Player Component */}
          {videoId ? (
            <Player 
              videoId={videoId} 
              startTime={startTime} 
              endTime={endTime}
              isLooping={isLooping}
              onCurrentTimeChange={setCurrentTime}
              onPlayerReady={handlePlayerReady}
            />
          ) : (
            <div className="w-full aspect-video bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-center flex-col gap-4 text-zinc-600">
              <Youtube className="w-16 h-16 opacity-20" />
              <p>{UI.EMPTY_STATE}</p>
            </div>
          )}

          {/* Playback Controls (Play/Pause/Loop Toggle) */}
          <div className="flex items-center justify-between bg-zinc-900/80 p-4 rounded-xl border border-zinc-800 backdrop-blur-sm">
             <div className="flex items-center gap-2">
                <span className="font-mono text-red-400 text-lg tabular-nums w-20">
                  {formatTime(currentTime)}
                </span>
                <span className="text-zinc-600">/</span>
                <span className="font-mono text-zinc-500 text-sm tabular-nums">
                  {formatTime(player ? player.getDuration() : 0)}
                </span>
             </div>

             <div className="flex items-center gap-4">
                <button 
                  onClick={toggleLoop}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isLooping ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'text-zinc-400 hover:text-zinc-200'}`}
                >
                  <RotateCw className={`w-4 h-4 ${isLooping ? 'animate-spin-slow' : ''}`} />
                  {isLooping ? UI.LOOP_ON : UI.LOOP_OFF}
                </button>
             </div>
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-6">
          <div className="bg-zinc-900/30 rounded-2xl border border-zinc-800 p-6 space-y-8 h-full">
            <div>
              <h3 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
                <Clock className="w-5 h-5 text-red-500" />
                {UI.SECTION_TITLE}
              </h3>
              <p className="text-sm text-zinc-500">{UI.SECTION_HELPER}</p>
            </div>

            <div className="space-y-6">
              {/* Start Time Control */}
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{UI.LABEL_START}</label>
                  <button 
                    onClick={handleSeekStart}
                    className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
                  >
                    <SkipBack className="w-3 h-3" /> {UI.ACTION_SEEK_START}
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={startInput}
                    onChange={handleStartInputChange}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xl font-mono text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all text-center tracking-widest"
                  />
                  <button
                    onClick={handleSetStart}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 rounded-lg border border-zinc-700 transition-colors flex flex-col items-center justify-center min-w-[80px]"
                    title={UI.ACTION_CAPTURE_TITLE}
                  >
                    <span className="text-xs font-bold uppercase">{UI.ACTION_CAPTURE_PRIMARY}</span>
                    <span className="text-[10px] text-zinc-500 opacity-60">{UI.ACTION_CAPTURE_SECONDARY}</span>
                  </button>
                </div>
              </div>

              {/* Connector Visual */}
              <div className="flex justify-center -my-2 opacity-20">
                <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-700 to-zinc-700"></div>
              </div>

              {/* End Time Control */}
              <div className="space-y-3">
                 <div className="flex justify-between items-end">
                   <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{UI.LABEL_END}</label>
                   <div className="h-4"></div> {/* Spacer to match layout */}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={endInput}
                    onChange={handleEndInputChange}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xl font-mono text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all text-center tracking-widest"
                  />
                  <button
                    onClick={handleSetEnd}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 rounded-lg border border-zinc-700 transition-colors flex flex-col items-center justify-center min-w-[80px]"
                    title={UI.ACTION_CAPTURE_TITLE}
                  >
                    <span className="text-xs font-bold uppercase">{UI.ACTION_CAPTURE_PRIMARY}</span>
                    <span className="text-[10px] text-zinc-500 opacity-60">{UI.ACTION_CAPTURE_SECONDARY}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-6 border-t border-zinc-800/50">
               <button 
                   onClick={() => {
                     setStartTime(DEFAULT_START_TIME);
                     setEndTime(player ? player.getDuration() : DEFAULT_END_TIME);
                     setStartInput(DEFAULT_TIME_INPUT);
                     setEndInput(formatTime(player ? player.getDuration() : DEFAULT_END_TIME));
                   }}
                  className="w-full py-3 bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl text-sm font-medium transition-colors border border-dashed border-zinc-700 hover:border-zinc-500"
               >
                 {UI.ACTION_RESET_LOOP}
               </button>
            </div>
            
            {/* Tips */}
            <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-4 mt-4">
              <p className="text-xs text-blue-300/80 leading-relaxed">
                <strong className="text-blue-400 block mb-1">{UI.TIP_HEADING}</strong>
                {UI.TIP_BODY}
              </p>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default App;