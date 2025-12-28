import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { Track } from '../App';

interface Props {
  currentTrack: Track | null;
  moodHistory: Array<{ timestamp: string; mood: string; energy: number }>;
}

interface Stats {
  totalTracks: number;
  totalListeningTime: number;
  topGenres: { genre: string; count: number }[];
  moodDistribution: { mood: string; percentage: number }[];
  avgEnergy: number;
  avgBpm: number;
}

export default function ListeningStats({ currentTrack, moodHistory }: Props) {
  const [stats, setStats] = useState<Stats>({
    totalTracks: 0,
    totalListeningTime: 0,
    topGenres: [],
    moodDistribution: [],
    avgEnergy: 0,
    avgBpm: 0,
  });
  const [trackHistory, setTrackHistory] = useState<Track[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  // Track history
  useEffect(() => {
    if (currentTrack && !trackHistory.find(t => t.id === currentTrack.id)) {
      setTrackHistory(prev => [...prev, currentTrack].slice(-50)); // Keep last 50
    }
  }, [currentTrack, trackHistory]);

  // Calculate stats
  useEffect(() => {
    if (trackHistory.length === 0) return;

    // Genre distribution
    const genreCounts: Record<string, number> = {};
    trackHistory.forEach(track => {
      genreCounts[track.genre] = (genreCounts[track.genre] || 0) + 1;
    });
    const topGenres = Object.entries(genreCounts)
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);

    // Average energy and BPM
    const avgEnergy = trackHistory.reduce((sum, t) => sum + t.energy, 0) / trackHistory.length;
    const avgBpm = trackHistory.reduce((sum, t) => sum + t.bpm, 0) / trackHistory.length;

    // Mood distribution
    const moodCounts: Record<string, number> = {};
    moodHistory.forEach(m => {
      moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1;
    });
    const totalMoods = moodHistory.length || 1;
    const moodDistribution = Object.entries(moodCounts)
      .map(([mood, count]) => ({ mood, percentage: (count / totalMoods) * 100 }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 4);

    setStats({
      totalTracks: trackHistory.length,
      totalListeningTime: trackHistory.length * 3, // ~3 min per track
      topGenres,
      moodDistribution,
      avgEnergy,
      avgBpm: Math.round(avgBpm),
    });
  }, [trackHistory, moodHistory]);

  const moodEmojis: Record<string, string> = {
    energetic: '⚡',
    calm: '🌊',
    happy: '✨',
    sad: '🌧️',
    focused: '🎯',
    stressed: '🔥',
    romantic: '💫',
    nostalgic: '🌅',
    relaxed: '🧘',
    neutral: '🎵',
  };

  return (
    <motion.div 
      className="glass rounded-3xl gradient-border overflow-hidden"
      layout
    >
      {/* Header - Always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-5 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-ember to-rose rounded-xl flex items-center justify-center">
            <span className="text-xl">📊</span>
          </div>
          <div className="text-left">
            <h3 className="font-display font-semibold text-gray-900">Session Stats</h3>
            <p className="text-xs text-gray-500">{stats.totalTracks} tracks • {stats.totalListeningTime} min</p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          className="text-gray-400"
        >
          ▼
        </motion.div>
      </button>

      {/* Expanded Stats */}
      <motion.div
        initial={false}
        animate={{ height: isExpanded ? 'auto' : 0 }}
        className="overflow-hidden"
      >
        <div className="px-5 pb-5 space-y-4">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <div className="font-display text-2xl font-bold text-ember">{stats.avgBpm}</div>
              <div className="text-xs text-gray-500">Avg BPM</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <div className="font-display text-2xl font-bold text-violet">{(stats.avgEnergy * 100).toFixed(0)}%</div>
              <div className="text-xs text-gray-500">Avg Energy</div>
            </div>
          </div>

          {/* Top Genres */}
          {stats.topGenres.length > 0 && (
            <div>
              <h4 className="text-xs text-gray-400 uppercase tracking-wide mb-2">Top Genres</h4>
              <div className="space-y-2">
                {stats.topGenres.map((genre, index) => (
                  <div key={genre.genre} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700 capitalize w-20 truncate">
                      {genre.genre}
                    </span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(genre.count / stats.totalTracks) * 100}%` }}
                        className="h-full bg-gradient-to-r from-ember to-rose rounded-full"
                        transition={{ delay: index * 0.1 }}
                      />
                    </div>
                    <span className="text-xs text-gray-400">{genre.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mood Distribution */}
          {stats.moodDistribution.length > 0 && (
            <div>
              <h4 className="text-xs text-gray-400 uppercase tracking-wide mb-2">Mood Journey</h4>
              <div className="flex flex-wrap gap-2">
                {stats.moodDistribution.map((mood) => (
                  <div 
                    key={mood.mood}
                    className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 rounded-full"
                  >
                    <span>{moodEmojis[mood.mood] || '🎵'}</span>
                    <span className="text-xs text-gray-600 capitalize">{mood.mood}</span>
                    <span className="text-xs text-gray-400">({mood.percentage.toFixed(0)}%)</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fun Fact */}
          {stats.totalTracks > 5 && (
            <div className="p-3 bg-gradient-to-r from-violet/5 to-rose/5 rounded-xl border border-violet/10">
              <p className="text-xs text-gray-600">
                🎵 <strong>Fun fact:</strong> You've explored {stats.topGenres.length} different genres this session!
                {stats.avgEnergy > 0.7 && " You're in a high-energy mood!"}
                {stats.avgEnergy < 0.4 && " Keeping it chill today!"}
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

