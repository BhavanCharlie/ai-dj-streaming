import { motion } from 'framer-motion';
import type { Mood } from '../App';

interface Props {
  mood: Mood | null;
}

const moodConfig: Record<string, { 
  emoji: string; 
  gradient: string; 
  glow: string;
  color: string;
  bgGradient: string;
}> = {
  energetic: { 
    emoji: '⚡', 
    gradient: 'from-orange-500 to-red-500', 
    glow: 'shadow-glow-ember',
    color: 'text-orange-400',
    bgGradient: 'rgba(255, 107, 53, 0.15)',
  },
  calm: { 
    emoji: '🌊', 
    gradient: 'from-cyan-400 to-blue-500', 
    glow: 'shadow-[0_0_30px_rgba(6,182,212,0.4)]',
    color: 'text-cyan-400',
    bgGradient: 'rgba(6, 182, 212, 0.15)',
  },
  happy: { 
    emoji: '✨', 
    gradient: 'from-yellow-400 to-orange-500', 
    glow: 'shadow-[0_0_30px_rgba(250,204,21,0.4)]',
    color: 'text-yellow-400',
    bgGradient: 'rgba(250, 204, 21, 0.15)',
  },
  sad: { 
    emoji: '🌧', 
    gradient: 'from-blue-500 to-indigo-600', 
    glow: 'shadow-[0_0_30px_rgba(99,102,241,0.4)]',
    color: 'text-indigo-400',
    bgGradient: 'rgba(99, 102, 241, 0.15)',
  },
  focused: { 
    emoji: '🎯', 
    gradient: 'from-violet to-indigo-600', 
    glow: 'shadow-glow-violet',
    color: 'text-violet',
    bgGradient: 'rgba(139, 92, 246, 0.15)',
  },
  stressed: { 
    emoji: '🔥', 
    gradient: 'from-red-500 to-rose-600', 
    glow: 'shadow-glow-rose',
    color: 'text-red-400',
    bgGradient: 'rgba(239, 68, 68, 0.15)',
  },
  romantic: { 
    emoji: '💫', 
    gradient: 'from-rose to-pink-500', 
    glow: 'shadow-glow-rose',
    color: 'text-pink-400',
    bgGradient: 'rgba(255, 20, 147, 0.15)',
  },
  nostalgic: { 
    emoji: '🌅', 
    gradient: 'from-amber-500 to-orange-600', 
    glow: 'shadow-glow-ember',
    color: 'text-amber-400',
    bgGradient: 'rgba(245, 158, 11, 0.15)',
  },
  neutral: { 
    emoji: '🎵', 
    gradient: 'from-gray-500 to-gray-600', 
    glow: 'shadow-[0_0_20px_rgba(156,163,175,0.3)]',
    color: 'text-gray-400',
    bgGradient: 'rgba(156, 163, 175, 0.1)',
  },
};

export default function MoodDisplay({ mood }: Props) {
  if (!mood) {
    return (
      <div className="glass rounded-3xl p-6 gradient-border">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display text-lg font-semibold text-white">Current Mood</h3>
        </div>
        <div className="flex items-center justify-center h-40">
          <motion.div
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-center"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/5 flex items-center justify-center">
              <span className="text-3xl opacity-30">🎵</span>
            </div>
            <p className="text-white/40">Analyzing your mood...</p>
          </motion.div>
        </div>
      </div>
    );
  }
  
  const config = moodConfig[mood.primary_mood] || moodConfig.neutral;

  return (
    <div className="glass rounded-3xl p-6 gradient-border relative overflow-hidden">
      {/* Mood-based background glow */}
      <div 
        className="absolute inset-0 opacity-30 transition-all duration-1000"
        style={{ background: `radial-gradient(circle at 30% 30%, ${config.bgGradient}, transparent 70%)` }}
      />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display text-lg font-semibold text-gray-900">Current Mood</h3>
          <span className="chip chip-neutral text-xs">
            {(mood.confidence * 100).toFixed(0)}% confident
          </span>
        </div>
        
        {/* Main Mood Display */}
        <div className="flex items-start gap-6 mb-8">
          <motion.div
            key={mood.primary_mood}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br ${config.gradient} flex items-center justify-center`}
            style={{
              boxShadow: `
                ${config.glow.includes('ember') ? '0 0 30px rgba(255, 107, 53, 0.4)' : 
                  config.glow.includes('violet') ? '0 0 30px rgba(139, 92, 246, 0.4)' :
                  config.glow.includes('rose') ? '0 0 30px rgba(255, 20, 147, 0.4)' : 
                  '0 0 30px rgba(156, 163, 175, 0.3)'},
                0 0 20px rgba(255, 255, 255, 0.1),
                inset 0 2px 0 rgba(255, 255, 255, 0.25)
              `
            }}
          >
            <span className="text-4xl">{config.emoji}</span>
            
            {/* Animated ring */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className={`absolute inset-0 rounded-2xl border-2 border-current ${config.color}`}
            />
          </motion.div>
          
          <div className="flex-1">
            <motion.h4
              key={mood.primary_mood}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`font-display text-2xl font-bold capitalize ${config.color} mb-2`}
            >
              {mood.primary_mood}
            </motion.h4>
            <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
              {mood.reasoning}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs px-2 py-1 rounded-lg bg-gray-100 text-gray-600 font-mono">
                🎵 {mood.recommended_bpm_range[0]}-{mood.recommended_bpm_range[1]} BPM
              </span>
            </div>
          </div>
        </div>
        
        {/* Mood Metrics */}
        <div className="grid grid-cols-3 gap-4">
          {/* Energy */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-500 uppercase tracking-wide">Energy</span>
              <span className="font-display font-bold text-ember">
                {(mood.energy_level * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-20 flex items-end justify-center">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${mood.energy_level * 100}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-ember to-coral"
              />
            </div>
          </div>
          
          {/* Positivity */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-500 uppercase tracking-wide">Positivity</span>
              <span className="font-display font-bold text-success">
                {(mood.valence * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-20 flex items-end justify-center">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${mood.valence * 100}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-success to-info"
              />
            </div>
          </div>
          
          {/* Arousal */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-500 uppercase tracking-wide">Arousal</span>
              <span className="font-display font-bold text-violet">
                {(mood.arousal * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-20 flex items-end justify-center">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${mood.arousal * 100}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-violet to-rose"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
