import { motion } from 'framer-motion';
import type { Track, Mood } from '../App';

interface Props {
  track: Track | null;
  mood: Mood | null;
  isPlaying?: boolean;
}

export default function NowPlaying({ track, mood, isPlaying = false }: Props) {
  if (!track) {
    return (
      <div className="glass rounded-3xl p-10 gradient-border relative overflow-hidden">
        <div className="flex flex-col items-center justify-center h-64">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="w-32 h-32 rounded-full mb-6 opacity-20"
            style={{
              background: 'repeating-radial-gradient(circle at center, #2a2535 0px, #2a2535 2px, #1a1625 3px, #1a1625 12px)',
            }}
          />
          <p className="text-white/40 font-display text-lg">Waiting for music...</p>
          <p className="text-white/20 text-sm mt-2">Select an activity to begin</p>
        </div>
      </div>
    );
  }

  const moodMatch = mood ? calculateMoodMatch(track, mood) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="glass rounded-3xl p-8 lg:p-10 gradient-border relative overflow-hidden"
    >
      {/* Animated background based on album colors */}
      <div className="absolute inset-0 opacity-40">
        <motion.div
          animate={{
            background: [
              'radial-gradient(ellipse at 20% 30%, rgba(255, 107, 53, 0.3) 0%, transparent 60%)',
              'radial-gradient(ellipse at 80% 70%, rgba(139, 92, 246, 0.3) 0%, transparent 60%)',
              'radial-gradient(ellipse at 50% 50%, rgba(255, 20, 147, 0.3) 0%, transparent 60%)',
              'radial-gradient(ellipse at 20% 30%, rgba(255, 107, 53, 0.3) 0%, transparent 60%)',
            ],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0"
        />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8">
        {/* Vinyl Record with Album Art */}
        <div className="relative flex-shrink-0">
          {/* White spill behind vinyl */}
          <div 
            className="absolute inset-0 -m-8 rounded-full opacity-40"
            style={{
              background: 'radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, transparent 60%)',
              filter: 'blur(30px)',
            }}
          />
          
          {/* Vinyl disc */}
          <motion.div
            animate={{ rotate: isPlaying ? 360 : 0 }}
            transition={{ 
              duration: 3, 
              repeat: isPlaying ? Infinity : 0, 
              ease: "linear" 
            }}
            className="relative w-48 h-48 lg:w-56 lg:h-56 rounded-full vinyl-record"
            style={{
              boxShadow: `
                inset 0 0 50px rgba(0, 0, 0, 0.5),
                0 10px 40px rgba(0, 0, 0, 0.5),
                0 0 80px rgba(255, 255, 255, 0.05)
              `
            }}
          >
            {/* Vinyl grooves */}
            <div 
              className="absolute inset-0 rounded-full"
              style={{
                background: `
                  repeating-radial-gradient(
                    circle at center,
                    rgba(255, 255, 255, 0.02) 0px,
                    transparent 1px,
                    transparent 8px
                  )
                `,
              }}
            />
            
            {/* Center label with album art */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 lg:w-28 lg:h-28 rounded-full overflow-hidden vinyl-label shadow-2xl">
                {track.album_art ? (
                  <motion.img
                    key={track.id}
                    initial={{ scale: 1.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    src={track.album_art}
                    alt={track.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-ember to-rose">
                    <span className="text-3xl">🎵</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Center hole */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-midnight border border-white/10" />
            </div>
            
            {/* Vinyl shine - enhanced with white spill */}
            <div 
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `
                  linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 40%),
                  linear-gradient(315deg, rgba(255,255,255,0.08) 0%, transparent 30%)
                `,
              }}
            />
          </motion.div>

          {/* Playing indicator */}
          {isPlaying && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-success flex items-center justify-center glow-success"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="flex gap-0.5 items-end h-4"
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ height: ['40%', '100%', '60%', '80%', '40%'] }}
                    transition={{ 
                      duration: 0.5, 
                      repeat: Infinity, 
                      delay: i * 0.1 
                    }}
                    className="w-1 bg-white rounded-full"
                  />
                ))}
              </motion.div>
            </motion.div>
          )}
        </div>

        {/* Track Info */}
        <div className="flex-1 text-center lg:text-left">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-gray-500 text-sm uppercase tracking-widest font-display mb-2"
          >
            Now Playing
          </motion.p>
          
          <motion.h2
            key={`title-${track.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-3xl lg:text-4xl font-bold text-gray-900 mb-2 leading-tight"
          >
            {track.name}
          </motion.h2>
          
          <motion.p
            key={`artist-${track.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 mb-6"
          >
            {track.artist}
          </motion.p>

          {/* Track Stats */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap justify-center lg:justify-start gap-3"
          >
            <span className="chip chip-ember">
              <span>♪</span>
              <span>{track.bpm} BPM</span>
            </span>
            <span className="chip chip-violet">
              <span>⚡</span>
              <span>{(track.energy * 100).toFixed(0)}%</span>
            </span>
            <span className="chip chip-success">
              <span>☀</span>
              <span>{(track.valence * 100).toFixed(0)}%</span>
            </span>
            <span className="chip chip-neutral">
              <span>🎸</span>
              <span className="capitalize">{track.genre}</span>
            </span>
          </motion.div>

          {/* Mood Match */}
          {mood && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-6"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500 uppercase tracking-wide">Mood Match</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${moodMatch}%` }}
                    transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-ember via-rose to-violet"
                  />
                </div>
                <span className="font-display font-semibold text-ember text-glow-sm">
                  {moodMatch}%
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Equalizer Animation at Bottom */}
      <div className="absolute bottom-0 inset-x-0 h-16 flex items-end justify-center gap-1 pb-4 opacity-30">
        {[...Array(32)].map((_, i) => (
          <motion.div
            key={i}
            animate={isPlaying ? {
              height: ['15%', `${20 + Math.random() * 70}%`, '15%'],
            } : { height: '15%' }}
            transition={{
              duration: 0.3 + Math.random() * 0.3,
              repeat: isPlaying ? Infinity : 0,
              ease: "easeInOut",
              delay: i * 0.02,
            }}
            className="w-1 rounded-full"
            style={{
              background: `linear-gradient(to top, 
                rgba(255, 107, 53, 0.8), 
                rgba(255, 20, 147, 0.6), 
                rgba(139, 92, 246, 0.4)
              )`,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

function calculateMoodMatch(track: Track, mood: Mood): number {
  const [minBpm, maxBpm] = mood.recommended_bpm_range;
  
  let bpmScore = 0;
  if (track.bpm >= minBpm && track.bpm <= maxBpm) {
    bpmScore = 1;
  } else {
    const distance = Math.min(Math.abs(track.bpm - minBpm), Math.abs(track.bpm - maxBpm));
    bpmScore = Math.max(0, 1 - distance / 50);
  }
  
  const energyScore = 1 - Math.abs(track.energy - mood.energy_level);
  const valenceScore = 1 - Math.abs(track.valence - mood.valence);
  const totalScore = (bpmScore * 0.3 + energyScore * 0.4 + valenceScore * 0.3) * 100;
  
  return Math.round(totalScore);
}
