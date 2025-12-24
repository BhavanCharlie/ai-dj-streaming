import { motion, AnimatePresence } from 'framer-motion';
import type { Track } from '../App';

interface Props {
  tracks: Track[];
  currentTrackId?: string;
}

export default function Playlist({ tracks, currentTrackId }: Props) {
  return (
    <div className="glass rounded-3xl p-6 gradient-border h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display text-lg font-semibold text-white">Up Next</h3>
        <span className="chip chip-neutral">
          {tracks.length} tracks
        </span>
      </div>
      
      <div className="flex-1 space-y-2 max-h-[500px] overflow-y-auto pr-1 scrollbar-hide">
        <AnimatePresence>
          {tracks.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-5xl mb-3 opacity-30"
              >
                🎶
              </motion.div>
              <p className="text-white/30">No tracks in queue</p>
              <p className="text-white/20 text-sm mt-1">Select an activity to begin</p>
            </motion.div>
          ) : (
            tracks.map((track, index) => {
              const isPlaying = track.id === currentTrackId;
              
              return (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ x: 4 }}
                  className={`
                    group relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 cursor-pointer
                    ${isPlaying 
                      ? 'bg-gradient-to-r from-ember/20 to-rose/20 border border-ember/30' 
                      : 'bg-white/5 hover:bg-white/10 border border-transparent'
                    }
                  `}
                >
                  {/* Album art or number */}
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                    {track.album_art ? (
                      <img 
                        src={track.album_art} 
                        alt={track.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-ember/30 to-violet/30 flex items-center justify-center">
                        <span className="text-lg">🎵</span>
                      </div>
                    )}
                    
                    {/* Playing indicator overlay */}
                    {isPlaying && (
                      <motion.div 
                        className="absolute inset-0 bg-black/50 flex items-center justify-center"
                      >
                        <motion.div className="flex gap-0.5 items-end h-4">
                          {[0, 1, 2].map((i) => (
                            <motion.div
                              key={i}
                              animate={{ height: ['30%', '100%', '50%', '80%', '30%'] }}
                              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                              className="w-1 bg-ember rounded-full"
                            />
                          ))}
                        </motion.div>
                      </motion.div>
                    )}
                    
                    {/* Index number (when not playing) */}
                    {!isPlaying && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-white font-display font-bold text-sm">{index + 1}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Track info */}
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-medium truncate text-sm ${
                      isPlaying ? 'text-ember' : 'text-white'
                    }`}>
                      {track.name}
                    </h4>
                    <p className="text-xs text-white/40 truncate">{track.artist}</p>
                    
                    {/* Mini stats */}
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/50">
                        {track.bpm}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-ember/20 text-ember/70">
                        ⚡{(track.energy * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  
                  {/* Energy indicator bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 overflow-hidden rounded-b-xl">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${track.energy * 100}%` }}
                      transition={{ duration: 0.5, delay: index * 0.05 }}
                      className="h-full bg-gradient-to-r from-ember via-rose to-violet"
                    />
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
      
      {/* Genre Distribution */}
      {tracks.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="text-xs text-white/30 uppercase tracking-wide mb-2">Genre Mix</div>
          <div className="flex flex-wrap gap-1.5">
            {getGenreDistribution(tracks).map(({ genre, count }) => (
              <span 
                key={genre}
                className="text-xs px-2 py-1 rounded-lg bg-gradient-to-r from-violet/10 to-rose/10 text-white/60 border border-white/5"
              >
                {genre} <span className="text-ember">({count})</span>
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
