import { motion } from 'framer-motion';
import type { Mood } from '../App';

interface Props {
  mood: Mood | null;
}

const moodEmojis: Record<string, string> = {
  energetic: '⚡',
  calm: '🧘',
  happy: '😊',
  sad: '😢',
  focused: '🎯',
  stressed: '😰',
  romantic: '💕',
  nostalgic: '🌅',
  neutral: '😐',
};

const moodColors: Record<string, { bg: string; text: string; glow: string }> = {
  energetic: { bg: 'from-orange-500 to-red-500', text: 'text-orange-400', glow: 'shadow-orange-500/50' },
  calm: { bg: 'from-blue-400 to-cyan-500', text: 'text-cyan-400', glow: 'shadow-cyan-500/50' },
  happy: { bg: 'from-yellow-400 to-orange-500', text: 'text-yellow-400', glow: 'shadow-yellow-500/50' },
  sad: { bg: 'from-blue-600 to-indigo-700', text: 'text-blue-400', glow: 'shadow-blue-500/50' },
  focused: { bg: 'from-purple-500 to-indigo-600', text: 'text-purple-400', glow: 'shadow-purple-500/50' },
  stressed: { bg: 'from-red-500 to-pink-600', text: 'text-red-400', glow: 'shadow-red-500/50' },
  romantic: { bg: 'from-pink-400 to-rose-500', text: 'text-pink-400', glow: 'shadow-pink-500/50' },
  nostalgic: { bg: 'from-amber-500 to-orange-600', text: 'text-amber-400', glow: 'shadow-amber-500/50' },
  neutral: { bg: 'from-gray-500 to-gray-600', text: 'text-gray-400', glow: 'shadow-gray-500/50' },
};

export default function MoodDisplay({ mood }: Props) {
  if (!mood) {
    return (
      <div className="glass rounded-2xl p-6 gradient-border">
        <h3 className="font-display text-lg font-semibold text-white mb-4">Current Mood</h3>
        <div className="flex items-center justify-center h-32">
          <div className="text-gray-500 animate-pulse">Analyzing mood...</div>
        </div>
      </div>
    );
  }
  
  const emoji = moodEmojis[mood.primary_mood] || '🎵';
  const colors = moodColors[mood.primary_mood] || moodColors.neutral;

  return (
    <div className="glass rounded-2xl p-6 gradient-border">
      <h3 className="font-display text-lg font-semibold text-white mb-4">Current Mood</h3>
      
      {/* Main Mood Display */}
      <div className="flex items-center gap-6 mb-6">
        <motion.div
          key={mood.primary_mood}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${colors.bg} flex items-center justify-center shadow-lg ${colors.glow}`}
        >
          <span className="text-5xl">{emoji}</span>
        </motion.div>
        
        <div className="flex-1">
          <motion.h4
            key={mood.primary_mood}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`font-display text-2xl font-bold capitalize ${colors.text}`}
          >
            {mood.primary_mood}
          </motion.h4>
          <p className="text-gray-400 text-sm mt-1 line-clamp-2">
            {mood.reasoning}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-300">
              Confidence: {(mood.confidence * 100).toFixed(0)}%
            </span>
            <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-300">
              BPM: {mood.recommended_bpm_range[0]}-{mood.recommended_bpm_range[1]}
            </span>
          </div>
        </div>
      </div>
      
      {/* Mood Metrics */}
      <div className="grid grid-cols-3 gap-4">
        {/* Energy */}
        <div className="text-center">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Energy</div>
          <div className="relative h-24 flex items-end justify-center">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${mood.energy_level * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-8 bg-gradient-to-t from-ai-orange to-ai-red rounded-t-lg"
            />
          </div>
          <div className="font-display text-lg font-semibold mt-2">
            {(mood.energy_level * 100).toFixed(0)}%
          </div>
        </div>
        
        {/* Valence (Positivity) */}
        <div className="text-center">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Positivity</div>
          <div className="relative h-24 flex items-end justify-center">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${mood.valence * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-8 bg-gradient-to-t from-ai-green to-ai-cyan rounded-t-lg"
            />
          </div>
          <div className="font-display text-lg font-semibold mt-2">
            {(mood.valence * 100).toFixed(0)}%
          </div>
        </div>
        
        {/* Arousal (Excitement) */}
        <div className="text-center">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Arousal</div>
          <div className="relative h-24 flex items-end justify-center">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${mood.arousal * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-8 bg-gradient-to-t from-ai-purple to-ai-pink rounded-t-lg"
            />
          </div>
          <div className="font-display text-lg font-semibold mt-2">
            {(mood.arousal * 100).toFixed(0)}%
          </div>
        </div>
      </div>
    </div>
  );
}

