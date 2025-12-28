import { motion } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface MoodEntry {
  timestamp: string;
  mood: string;
  energy: number;
}

interface Props {
  history: MoodEntry[];
}

const moodColors: Record<string, string> = {
  energetic: '#ff6b35',
  calm: '#06b6d4',
  happy: '#facc15',
  sad: '#6366f1',
  focused: '#8b5cf6',
  stressed: '#ef4444',
  romantic: '#ff1493',
  nostalgic: '#f59e0b',
  neutral: '#6b7280',
};

export default function MoodTimeline({ history }: Props) {
  if (history.length < 2) {
    return (
      <div className="glass rounded-3xl p-6 gradient-border">
        <h3 className="font-display text-lg font-semibold text-gray-900 mb-4">Mood Timeline</h3>
        <div className="flex items-center justify-center h-28">
          <motion.div 
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-center"
          >
            <div className="text-3xl mb-2 opacity-30">📊</div>
            <p className="text-gray-400 text-sm">Collecting mood data...</p>
          </motion.div>
        </div>
      </div>
    );
  }

  const chartData = history.map((entry, index) => ({
    time: index,
    energy: entry.energy * 100,
    mood: entry.mood,
  }));

  // Get mood transitions
  const moodTransitions: Array<{ from: string; to: string }> = [];
  for (let i = 1; i < history.length; i++) {
    if (history[i].mood !== history[i - 1].mood) {
      moodTransitions.push({
        from: history[i - 1].mood,
        to: history[i].mood,
      });
    }
  }

  const currentMood = history[history.length - 1]?.mood || 'neutral';

  return (
    <div className="glass rounded-3xl p-6 gradient-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold text-gray-900">Mood Timeline</h3>
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: moodColors[currentMood] }}
          />
          <span className="text-xs text-gray-500">{history.length} updates</span>
        </div>
      </div>
      
      {/* Energy Chart */}
      <div className="h-24 -mx-2 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="moodEnergyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff6b35" stopOpacity={0.6} />
                <stop offset="50%" stopColor="#ff1493" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="energy"
              stroke="#ff6b35"
              strokeWidth={2}
              fill="url(#moodEnergyGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Mood Transitions */}
      {moodTransitions.length > 0 && (
        <div className="mb-4">
          <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">Transitions</div>
          <div className="flex flex-wrap gap-2">
            {moodTransitions.slice(-4).map((transition, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-1.5 text-xs bg-gray-50 px-2.5 py-1.5 rounded-lg border border-gray-200"
              >
                <span 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: moodColors[transition.from] }}
                />
                <span className="text-gray-500 capitalize">{transition.from}</span>
                <span className="text-gray-300">→</span>
                <span 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: moodColors[transition.to] }}
                />
                <span className="text-gray-700 capitalize">{transition.to}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
      
      {/* Current Mood */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <span className="text-xs text-gray-400 uppercase tracking-wide">Current</span>
        <motion.div 
          key={currentMood}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <motion.span 
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-3 h-3 rounded-full"
            style={{ 
              backgroundColor: moodColors[currentMood],
              boxShadow: `0 0 10px ${moodColors[currentMood]}50`
            }}
          />
          <span className="font-display font-semibold capitalize text-gray-800">
            {currentMood}
          </span>
        </motion.div>
      </div>
    </div>
  );
}
