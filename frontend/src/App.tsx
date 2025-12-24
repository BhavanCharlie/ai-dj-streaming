import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HeartRateMonitor from './components/HeartRateMonitor';
import MoodDisplay from './components/MoodDisplay';
import NowPlaying from './components/NowPlaying';
import Playlist from './components/Playlist';
import ActivityControl from './components/ActivityControl';
import MoodTimeline from './components/MoodTimeline';
import { useWebSocket } from './hooks/useWebSocket';

// Types
export interface Mood {
  primary_mood: string;
  energy_level: number;
  valence: number;
  arousal: number;
  confidence: number;
  reasoning: string;
  recommended_bpm_range: [number, number];
}

export interface Track {
  id: string;
  name: string;
  artist: string;
  bpm: number;
  energy: number;
  valence: number;
  genre: string;
  album_art?: string;
}

export interface Biometrics {
  heart_rate: number;
  hrv: number;
  activity: string;
}

export interface AppState {
  biometrics: Biometrics;
  mood: Mood | null;
  currentTrack: Track | null;
  playlist: Track[];
  moodHistory: Array<{ timestamp: string; mood: string; energy: number }>;
  connected: boolean;
}

const initialState: AppState = {
  biometrics: { heart_rate: 72, hrv: 50, activity: 'resting' },
  mood: null,
  currentTrack: null,
  playlist: [],
  moodHistory: [],
  connected: false,
};

function App() {
  const [state, setState] = useState<AppState>(initialState);
  
  const handleMessage = useCallback((data: unknown) => {
    const message = data as Record<string, unknown>;
    setState(prev => {
      const newState = { ...prev };
      
      if (message.biometrics) {
        newState.biometrics = message.biometrics as Biometrics;
      }
      
      if (message.mood) {
        newState.mood = message.mood as Mood;
        // Add to history
        const mood = message.mood as Mood;
        newState.moodHistory = [
          ...prev.moodHistory.slice(-29),
          {
            timestamp: new Date().toISOString(),
            mood: mood.primary_mood,
            energy: mood.energy_level,
          }
        ];
      }
      
      if (message.current_track || message.playlist?.now_playing) {
        newState.currentTrack = (message.current_track || (message.playlist as Record<string, unknown>)?.now_playing) as Track;
      }
      
      if (message.playlist) {
        const playlist = message.playlist as Record<string, unknown>;
        if (Array.isArray(playlist)) {
          newState.playlist = playlist as Track[];
        } else if (playlist.playlist) {
          newState.playlist = playlist.playlist as Track[];
        }
      }
      
      return newState;
    });
  }, []);
  
  const { connected, sendMessage } = useWebSocket('ws://localhost:8000/ws', handleMessage);
  
  useEffect(() => {
    setState(prev => ({ ...prev, connected }));
  }, [connected]);
  
  const handleActivityChange = (activity: string) => {
    sendMessage({ type: 'set_activity', activity });
    
    // Also call the REST API for immediate effect
    fetch('http://localhost:8000/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activity }),
    }).catch(console.error);
  };
  
  const handleHeartRateChange = (hr: number) => {
    sendMessage({ type: 'set_heart_rate', heart_rate: hr });
    
    fetch('http://localhost:8000/biometric', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ heart_rate: hr, hrv_ms: 50, activity: 'manual' }),
    }).catch(console.error);
  };

  return (
    <div className="min-h-screen p-6 lg:p-8">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-ai-purple to-ai-pink flex items-center justify-center glow-purple">
                <span className="text-3xl">🎵</span>
              </div>
              {state.currentTrack && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-ai-green rounded-full flex items-center justify-center glow-green">
                  <span className="text-xs">▶</span>
                </div>
              )}
            </div>
            <div>
              <h1 className="font-display text-3xl lg:text-4xl font-bold bg-gradient-to-r from-ai-purple via-ai-pink to-ai-cyan bg-clip-text text-transparent">
                AI DJ
              </h1>
              <p className="text-gray-400 font-body">Mood-Adaptive Music Streaming</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${connected ? 'bg-ai-green/20 text-ai-green' : 'bg-ai-red/20 text-ai-red'}`}>
              <div className={`w-2 h-2 rounded-full ${connected ? 'bg-ai-green animate-pulse' : 'bg-ai-red'}`} />
              <span className="text-sm font-medium">
                {connected ? 'Live' : 'Connecting...'}
              </span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column - Biometrics & Controls */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 space-y-6"
        >
          <HeartRateMonitor 
            heartRate={state.biometrics.heart_rate}
            hrv={state.biometrics.hrv}
            activity={state.biometrics.activity}
            onHeartRateChange={handleHeartRateChange}
          />
          
          <ActivityControl 
            currentActivity={state.biometrics.activity}
            onActivityChange={handleActivityChange}
          />
        </motion.div>

        {/* Center Column - Now Playing & Mood */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-6 space-y-6"
        >
          <AnimatePresence mode="wait">
            <NowPlaying 
              key={state.currentTrack?.id || 'empty'}
              track={state.currentTrack}
              mood={state.mood}
            />
          </AnimatePresence>
          
          <MoodDisplay mood={state.mood} />
          
          <MoodTimeline history={state.moodHistory} />
        </motion.div>

        {/* Right Column - Playlist */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-3"
        >
          <Playlist 
            tracks={state.playlist}
            currentTrackId={state.currentTrack?.id}
          />
        </motion.div>
      </div>

      {/* Footer */}
      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 text-center text-gray-500 text-sm"
      >
        <p>
          Built with 💜 for Confluent + Google Cloud Hackathon
        </p>
        <p className="mt-1 text-xs">
          Powered by Kafka • Vertex AI • React
        </p>
      </motion.footer>
    </div>
  );
}

export default App;

