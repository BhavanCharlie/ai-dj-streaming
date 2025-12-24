import { motion, AnimatePresence } from 'framer-motion';
import type { Track } from '../App';

interface Props {
  tracks: Track[];
  currentTrackId?: string;
}

export default function Playlist({ tracks, currentTrackId }: Props) {
  return (
    <div className="glass rounded-2xl p-6 gradient-border h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold text-white">Up Next</h3>
        <span className="text-xs text-gray-500 bg-white/10 px-2 py-1 rounded-full">
          {tracks.length} tracks
        </span>
      </div>
      
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
        <AnimatePresence>
          {tracks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2 opacity-50">🎶</div>
              <p>No tracks in queue</p>
            </div>
          ) : (
            tracks.map((track, index) => (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.05 }}
                className={`
                  group relative p-3 rounded-xl transition-all duration-300
                  ${track.id === currentTrackId 
                    ? 'bg-gradient-to-r from-ai-purple/30 to-ai-pink/30 border border-ai-purple/50' 
                    : 'bg-white/5 hover:bg-white/10 border border-transparent'
                  }
                `}
              >
                {/* Track Number / Playing Indicator */}
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                  {track.id === currentTrackId ? (
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="text-ai-purple"
                    >
                      ▶
                    </motion.div>
                  ) : (
                    <span className="text-gray-600 text-sm font-medium group-hover:hidden">
                      {index + 1}
                    </span>
                  )}
                </div>
                
                <div className="ml-8">
                  <h4 className={`font-medium truncate ${
                    track.id === currentTrackId ? 'text-ai-purple' : 'text-white'
                  }`}>
                    {track.name}
                  </h4>
                  <p className="text-sm text-gray-500 truncate">{track.artist}</p>
                  
                  {/* Track mini stats */}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-gray-400">
                      {track.bpm} BPM
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-gray-400">
                      ⚡ {(track.energy * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
                
                {/* Energy bar */}
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/5 rounded-b-xl overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${track.energy * 100}%` }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="h-full bg-gradient-to-r from-ai-purple to-ai-pink"
                  />
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
      
      {/* Genre Distribution */}
      {tracks.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="text-xs text-gray-500 mb-2">Genre Mix</div>
          <div className="flex flex-wrap gap-2">
            {getGenreDistribution(tracks).map(({ genre, count }) => (
              <span 
                key={genre}
                className="text-xs px-2 py-1 rounded-full bg-gradient-to-r from-ai-purple/20 to-ai-pink/20 text-gray-300"
              >
                {genre} ({count})
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getGenreDistribution(tracks: Track[]): Array<{ genre: string; count: number }> {
  const genreCount: Record<string, number> = {};
  tracks.forEach(track => {
    genreCount[track.genre] = (genreCount[track.genre] || 0) + 1;
  });
  
  return Object.entries(genreCount)
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
}

