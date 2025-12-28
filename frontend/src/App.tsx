import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HeartRateMonitor from './components/HeartRateMonitor';
import MoodDisplay from './components/MoodDisplay';
import NowPlaying from './components/NowPlaying';
import Playlist from './components/Playlist';
import ActivityControl from './components/ActivityControl';
import MoodTimeline from './components/MoodTimeline';
import AudioPlayer from './components/AudioPlayer';
import LocationControl from './components/LocationControl';
import AmbientBackground from './components/AmbientBackground';
import DJAssistant from './components/DJAssistant';
import QuickMoodSelector from './components/QuickMoodSelector';
import PartyMode from './components/PartyMode';
import KeyboardShortcuts from './components/KeyboardShortcuts';
import ListeningStats from './components/ListeningStats';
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
  preview_url?: string;
  album?: string;
  duration_ms?: number;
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
  isPlaying: boolean;
  currentLocation: string;
}

const initialState: AppState = {
  biometrics: { heart_rate: 72, hrv: 50, activity: 'resting' },
  mood: null,
  currentTrack: null,
  playlist: [],
  moodHistory: [],
  connected: false,
  isPlaying: false,
  currentLocation: 'home',
};

const API_BASE = 'http://localhost:8000';

function App() {
  const [state, setState] = useState<AppState>(initialState);
  const [partyMode, setPartyMode] = useState(false);
  const [djAssistantOpen, setDjAssistantOpen] = useState(false);
  
  const handleMessage = useCallback((data: unknown) => {
    const message = data as Record<string, unknown>;
    setState(prev => {
      const newState = { ...prev };
      
      if (message.biometrics) {
        newState.biometrics = message.biometrics as Biometrics;
      }
      
      if (message.mood) {
        newState.mood = message.mood as Mood;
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
      
      if (message.current_track || (message.playlist as Record<string, unknown>)?.now_playing) {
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
      
      if (typeof message.is_playing === 'boolean') {
        newState.isPlaying = message.is_playing;
      }
      
      return newState;
    });
  }, []);
  
  const { connected, sendMessage } = useWebSocket('ws://localhost:8000/ws', handleMessage);
  
  useEffect(() => {
    setState(prev => ({ ...prev, connected }));
  }, [connected]);
  
  const handleActivityChange = useCallback((activity: string) => {
    setState(prev => ({
      ...prev,
      biometrics: { ...prev.biometrics, activity },
    }));
    
    sendMessage({ type: 'set_activity', activity });
    
    fetch(`${API_BASE}/activity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activity }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.mood) {
          setState(prev => ({ ...prev, mood: data.mood }));
        }
      })
      .catch(err => console.error('Activity API error:', err));
  }, [sendMessage]);
  
  const handleHeartRateChange = useCallback((hr: number) => {
    sendMessage({ type: 'set_heart_rate', heart_rate: hr });
    
    fetch(`${API_BASE}/biometric`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ heart_rate: hr, hrv_ms: 50, activity: 'manual' }),
    }).catch(console.error);
  }, [sendMessage]);

  const handleLocationChange = useCallback((location: string) => {
    setState(prev => ({ ...prev, currentLocation: location }));
    
    fetch(`${API_BASE}/location`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.mood) {
          setState(prev => ({ ...prev, mood: data.mood }));
        }
      })
      .catch(err => console.error('Location API error:', err));
  }, []);

  const handlePlayPause = useCallback(() => {
    const endpoint = state.isPlaying ? '/playback/pause' : '/playback/play';
    fetch(`${API_BASE}${endpoint}`, { method: 'POST' })
      .then(() => setState(prev => ({ ...prev, isPlaying: !prev.isPlaying })))
      .catch(console.error);
  }, [state.isPlaying]);

  const handleNext = useCallback(() => {
    fetch(`${API_BASE}/playback/next`, { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        if (data.current_track) {
          setState(prev => ({ ...prev, currentTrack: data.current_track }));
        }
      })
      .catch(console.error);
  }, []);

  const handlePrevious = useCallback(() => {
    fetch(`${API_BASE}/playback/previous`, { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        if (data.current_track) {
          setState(prev => ({ ...prev, currentTrack: data.current_track }));
        }
      })
      .catch(console.error);
  }, []);

  const handleLike = useCallback((trackId: string) => {
    fetch(`${API_BASE}/track/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ track_id: trackId, action: 'like' }),
    }).catch(console.error);
  }, []);

  const handleDislike = useCallback((trackId: string) => {
    fetch(`${API_BASE}/track/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ track_id: trackId, action: 'dislike' }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.current_track) {
          setState(prev => ({ ...prev, currentTrack: data.current_track }));
        }
      })
      .catch(console.error);
  }, []);

  const handleTrackEnd = useCallback(() => {
    handleNext();
  }, [handleNext]);

  const handleMoodSelect = useCallback((mood: string) => {
    // Immediately update local state for responsive UI
    setState(prev => ({
      ...prev,
      mood: prev.mood ? { ...prev.mood, primary_mood: mood } : {
        primary_mood: mood,
        energy_level: 0.5,
        valence: 0.5,
        arousal: 0.5,
        confidence: 1.0,
        reasoning: `User selected ${mood}`,
        recommended_bpm_range: [80, 120] as [number, number],
      },
    }));
    
    // Then sync with backend
    fetch(`${API_BASE}/mood`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mood }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.mood) {
          setState(prev => ({ ...prev, mood: data.mood }));
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="min-h-screen relative">
      {/* Ambient Background */}
      <AmbientBackground 
        isPlaying={state.isPlaying} 
        energy={state.mood?.energy_level || 0.5} 
      />
      
      <div className="relative z-10 p-6 lg:p-8 xl:p-10">
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              {/* Logo */}
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.05 }}
              >
                {/* White spill behind logo */}
                <div 
                  className="absolute inset-0 -m-4 rounded-3xl opacity-30"
                  style={{
                    background: 'radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%)',
                    filter: 'blur(20px)',
                  }}
                />
                <motion.div 
                  animate={state.isPlaying ? { rotate: 360 } : { rotate: 0 }}
                  transition={{ duration: 4, repeat: state.isPlaying ? Infinity : 0, ease: "linear" }}
                  className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-ember via-rose to-violet flex items-center justify-center"
                  style={{
                    boxShadow: `
                      0 0 30px rgba(255, 107, 53, 0.4),
                      0 0 60px rgba(255, 107, 53, 0.2),
                      inset 0 1px 0 rgba(255, 255, 255, 0.3)
                    `
                  }}
                >
                  <span className="text-3xl">🎵</span>
                </motion.div>
                {state.isPlaying && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -bottom-1 -right-1 w-6 h-6 bg-success rounded-full flex items-center justify-center shadow-glow-success"
                  >
                    <motion.span 
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="text-xs"
                    >
                      ▶
                    </motion.span>
                  </motion.div>
                )}
              </motion.div>
              
              <div>
                <h1 className="font-display text-4xl lg:text-5xl font-bold text-gradient leading-none">
                  AI DJ
                </h1>
                <p className="text-gray-500 font-body text-sm mt-1">
                  Mood-Adaptive Music Streaming
                </p>
              </div>
            </div>
            
            {/* Connection Status */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl ${
                connected 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              <motion.div 
                animate={{ scale: connected ? [1, 1.3, 1] : 1 }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className={`w-2.5 h-2.5 rounded-full ${
                  connected ? 'bg-green-500' : 'bg-red-500'
                }`} 
              />
              <span className={`text-sm font-medium ${connected ? 'text-green-700' : 'text-red-700'}`}>
                {connected ? 'Live' : 'Connecting...'}
              </span>
            </motion.div>
          </div>
        </motion.header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8">
          
          {/* Left Column - Controls */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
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
            
            <LocationControl
              currentLocation={state.currentLocation}
              onLocationChange={handleLocationChange}
            />
            
            <QuickMoodSelector
              currentMood={state.mood?.primary_mood}
              onMoodSelect={handleMoodSelect}
            />
            
            <ListeningStats
              currentTrack={state.currentTrack}
              moodHistory={state.moodHistory}
            />
          </motion.div>

          {/* Center Column - Now Playing & Mood */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <AnimatePresence mode="wait">
              <NowPlaying 
                key={state.currentTrack?.id || 'empty'}
                track={state.currentTrack}
                mood={state.mood}
                isPlaying={state.isPlaying}
              />
            </AnimatePresence>
            
            <AudioPlayer
              track={state.currentTrack}
              isPlaying={state.isPlaying}
              onPlayPause={handlePlayPause}
              onNext={handleNext}
              onPrevious={handlePrevious}
              onLike={handleLike}
              onDislike={handleDislike}
              onTrackEnd={handleTrackEnd}
            />
            
            <MoodDisplay mood={state.mood} />
            
            <MoodTimeline history={state.moodHistory} />
          </motion.div>

          {/* Right Column - Playlist */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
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
          transition={{ delay: 0.6 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-gray-200 shadow-sm">
            <span className="text-gray-500 text-sm">Built with</span>
            <span className="text-lg">💜</span>
            <span className="text-gray-500 text-sm">for</span>
            <span className="text-gray-700 font-display text-sm">Confluent + Google Cloud</span>
          </div>
          <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-400">
            <span>Kafka</span>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <span>Vertex AI</span>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <span>React</span>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <span>Spotify</span>
          </div>
        </motion.footer>
      </div>
      
      {/* Floating Components */}
      <PartyMode isActive={partyMode} onToggle={() => setPartyMode(!partyMode)} />
      
      <DJAssistant 
        mood={state.mood}
        currentTrack={state.currentTrack}
        isOpen={djAssistantOpen}
        onToggle={() => setDjAssistantOpen(!djAssistantOpen)}
      />
      
      <KeyboardShortcuts
        isPlaying={state.isPlaying}
        onPlayPause={handlePlayPause}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onPartyToggle={() => setPartyMode(!partyMode)}
      />
    </div>
  );
}

export default App;
