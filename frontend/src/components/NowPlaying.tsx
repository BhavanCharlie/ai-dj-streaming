import { motion } from 'framer-motion';
import type { Track, Mood } from '../App';

interface Props {
  track: Track | null;
  mood: Mood | null;
}

export default function NowPlaying({ track, mood }: Props) {
  if (!track) {
    return (
      <div className="glass rounded-2xl p-8 gradient-border">
        <div className="flex items-center justify-center h-48">
          <div className="text-center">
            <div className="text-6xl mb-4 opacity-50">🎵</div>
            <p className="text-gray-400">Waiting for music...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="glass rounded-2xl p-8 gradient-border relative overflow-hidden"
    >
      {/* Animated background gradient based on mood */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0 bg-gradient-to-br from-ai-purple/30 via-transparent to-ai-pink/30" />
        <motion.div
          animate={{
            background: [
              'radial-gradient(circle at 20% 20%, rgba(168, 85, 247, 0.3), transparent 50%)',
              'radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.3), transparent 50%)',
              'radial-gradient(circle at 20% 80%, rgba(34, 211, 238, 0.3), transparent 50%)',
              'radial-gradient(circle at 80% 20%, rgba(168, 85, 247, 0.3), transparent 50%)',
            ],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0"
        />
      </div>

      <div className="relative z-10 flex items-center gap-8">
        {/* Album Art / Vinyl */}
        <div className="relative">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-40 h-40 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center shadow-2xl"
            style={{
              background: 'repeating-radial-gradient(circle at center, #1a1a1a, #1a1a1a 2px, #0a0a0a 3px, #0a0a0a 10px)',
            }}
          >
            {/* Center label */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-ai-purple to-ai-pink flex items-center justify-center">
              <span className="text-2xl">🎵</span>
            </div>
          </motion.div>
          
          {/* Vinyl shine */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Track Info */}
        <div className="flex-1">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-3xl font-bold text-white mb-2"
          >
            {track.name}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-400 mb-4"
          >
            {track.artist}
          </motion.p>

          {/* Track Stats */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-3"
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-ai-purple/20 text-ai-purple">
              <span className="text-sm">🎵</span>
              <span className="font-medium">{track.bpm} BPM</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-ai-orange/20 text-ai-orange">
              <span className="text-sm">⚡</span>
              <span className="font-medium">{(track.energy * 100).toFixed(0)}% Energy</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-ai-green/20 text-ai-green">
              <span className="text-sm">😊</span>
              <span className="font-medium">{(track.valence * 100).toFixed(0)}% Valence</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-gray-300">
              <span className="text-sm">🎸</span>
              <span className="font-medium capitalize">{track.genre}</span>
            </div>
          </motion.div>

          {/* Mood Match Indicator */}
          {mood && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-4 flex items-center gap-2"
            >
              <span className="text-xs text-gray-500">Mood Match:</span>
              <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${calculateMoodMatch(track, mood)}%` }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="h-full bg-gradient-to-r from-ai-green to-ai-cyan rounded-full"
                />
              </div>
              <span className="text-sm font-medium text-ai-cyan">
                {calculateMoodMatch(track, mood)}%
              </span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Equalizer Animation */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-end gap-1 h-8">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              height: ['20%', `${Math.random() * 80 + 20}%`, '20%'],
            }}
            transition={{
              duration: 0.3 + Math.random() * 0.3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.05,
            }}
            className="w-1 bg-gradient-to-t from-ai-purple to-ai-pink rounded-full"
          />
        ))}
      </div>
    </motion.div>
  );
}

function calculateMoodMatch(track: Track, mood: Mood): number {
  const [minBpm, maxBpm] = mood.recommended_bpm_range;
  
  // BPM match
  let bpmScore = 0;
  if (track.bpm >= minBpm && track.bpm <= maxBpm) {
    bpmScore = 1;
  } else {
    const distance = Math.min(Math.abs(track.bpm - minBpm), Math.abs(track.bpm - maxBpm));
    bpmScore = Math.max(0, 1 - distance / 50);
  }
  
  // Energy match
  const energyScore = 1 - Math.abs(track.energy - mood.energy_level);
  
  // Valence match
  const valenceScore = 1 - Math.abs(track.valence - mood.valence);
  
  const totalScore = (bpmScore * 0.3 + energyScore * 0.4 + valenceScore * 0.3) * 100;
  
  return Math.round(totalScore);
}

