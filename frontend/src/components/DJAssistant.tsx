import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Mood, Track } from '../App';

interface Message {
  id: string;
  type: 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

interface Props {
  mood: Mood | null;
  currentTrack: Track | null;
  isOpen: boolean;
  onToggle: () => void;
}

const djPersonalities = [
  "🎧 DJ Pulse here!",
  "🎵 Your AI DJ speaking!",
  "🎤 Hey, it's your mood maestro!",
  "🔊 AI DJ at your service!",
];

const getTrackInsight = (track: Track, mood: Mood): string => {
  const insights = [
    `I picked "${track.name}" because its ${track.bpm} BPM matches your ${mood.primary_mood} vibe perfectly!`,
    `This ${track.genre} track has ${(track.energy * 100).toFixed(0)}% energy - just what you need right now.`,
    `"${track.name}" by ${track.artist} - the ${(track.valence * 100).toFixed(0)}% positivity score fits your mood!`,
    `I noticed you're feeling ${mood.primary_mood}, so here's some ${track.genre} with the perfect energy level.`,
    `${track.artist}'s "${track.name}" has that sweet spot of ${track.bpm} BPM for your current state!`,
  ];
  return insights[Math.floor(Math.random() * insights.length)];
};

const getMoodTransitionMessage = (mood: Mood): string => {
  const messages: Record<string, string[]> = {
    energetic: [
      "I sense high energy! Let's keep that momentum going! 🔥",
      "You're fired up! Queuing some bangers for you!",
      "Energy levels rising! Time for some power tracks!",
    ],
    calm: [
      "Detecting a peaceful vibe. Switching to chill mode 🌊",
      "Taking it easy, I see. Here come the smooth tracks.",
      "Calm and collected - I've got the perfect ambient mix.",
    ],
    happy: [
      "Someone's in a great mood! Let's celebrate with upbeat tunes! ☀️",
      "Happiness detected! Queue the feel-good anthems!",
      "Your positive vibes are contagious! Here's the perfect soundtrack.",
    ],
    focused: [
      "Focus mode activated. Minimal distractions, maximum flow 🎯",
      "I see you're in the zone. Here's some concentration-boosting tracks.",
      "Deep work detected. Cueing instrumental focus music.",
    ],
    stressed: [
      "I sense some tension. Let me help you unwind with calming tunes 💆",
      "Stress levels up? I'm adjusting the tempo to help you relax.",
      "Take a deep breath. I'm playing something soothing.",
    ],
    relaxed: [
      "Relaxation mode on. Sit back and enjoy 🧘",
      "Chill vibes detected! Here's your relaxation playlist.",
      "Taking it slow - perfect time for some mellow tracks.",
    ],
  };
  const moodMessages = messages[mood.primary_mood] || ["Adjusting the mix for your current mood!"];
  return moodMessages[Math.floor(Math.random() * moodMessages.length)];
};

export default function DJAssistant({ mood, currentTrack, isOpen, onToggle }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [lastMood, setLastMood] = useState<string | null>(null);
  const [lastTrackId, setLastTrackId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Add initial greeting
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = djPersonalities[Math.floor(Math.random() * djPersonalities.length)];
      setMessages([{
        id: '1',
        type: 'assistant',
        content: `${greeting} I'm your AI-powered music curator. I analyze your biometrics, mood, and context to play the perfect tracks. Let's vibe! 🎶`,
        timestamp: new Date(),
      }]);
    }
  }, [messages.length]);

  // React to mood changes
  useEffect(() => {
    if (mood && mood.primary_mood !== lastMood) {
      setLastMood(mood.primary_mood);
      if (lastMood !== null) { // Don't announce on first load
        const message = getMoodTransitionMessage(mood);
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          type: 'assistant',
          content: message,
          timestamp: new Date(),
        }]);
      }
    }
  }, [mood, lastMood]);

  // React to track changes
  useEffect(() => {
    if (currentTrack && mood && currentTrack.id !== lastTrackId) {
      setLastTrackId(currentTrack.id);
      if (lastTrackId !== null) { // Don't announce on first load
        const insight = getTrackInsight(currentTrack, mood);
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          type: 'assistant',
          content: insight,
          timestamp: new Date(),
        }]);
      }
    }
  }, [currentTrack, mood, lastTrackId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        onClick={onToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-lg transition-all ${
          isOpen 
            ? 'bg-violet text-white' 
            : 'bg-white border border-gray-200 text-gray-700 hover:border-violet/50'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-2xl">🤖</span>
          {!isOpen && <span className="font-display font-medium">AI DJ</span>}
        </div>
        {messages.length > 1 && !isOpen && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 w-5 h-5 bg-ember text-white text-xs rounded-full flex items-center justify-center"
          >
            {messages.length - 1}
          </motion.div>
        )}
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 w-80 bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-violet to-rose p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🎧</span>
                </div>
                <div>
                  <h3 className="font-display font-bold text-white">AI DJ Assistant</h3>
                  <p className="text-white/70 text-xs">Powered by Gemini</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="h-72 overflow-y-auto p-4 space-y-3 scrollbar-hide">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.type === 'system' ? 'justify-center' : 'justify-start'}`}
                >
                  {message.type === 'assistant' ? (
                    <div className="bg-gray-100 rounded-2xl rounded-tl-md p-3 max-w-[90%]">
                      <p className="text-gray-700 text-sm">{message.content}</p>
                      <p className="text-gray-400 text-xs mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-violet/10 text-violet text-xs px-3 py-1 rounded-full">
                      {message.content}
                    </div>
                  )}
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Stats */}
            {mood && (
              <div className="border-t border-gray-100 p-3 bg-gray-50">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Current Vibe</span>
                  <span className="font-medium text-violet capitalize">{mood.primary_mood}</span>
                </div>
                <div className="flex items-center justify-between text-xs mt-1">
                  <span className="text-gray-500">Target BPM</span>
                  <span className="font-medium text-ember">{mood.recommended_bpm_range[0]}-{mood.recommended_bpm_range[1]}</span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

