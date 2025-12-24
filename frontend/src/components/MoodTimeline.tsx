import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface MoodEntry {
  timestamp: string;
  mood: string;
  energy: number;
}

interface Props {
  history: MoodEntry[];
}

const moodColors: Record<string, string> = {
  energetic: '#f97316',
  calm: '#22d3ee',
  happy: '#facc15',
  sad: '#6366f1',
  focused: '#a855f7',
  stressed: '#ef4444',
  romantic: '#ec4899',
  nostalgic: '#f59e0b',
  neutral: '#6b7280',
};

export default function MoodTimeline({ history }: Props) {
  if (history.length < 2) {
    return (
      <div className="glass rounded-2xl p-6 gradient-border">
        <h3 className="font-display text-lg font-semibold text-white mb-4">Mood Timeline</h3>
        <div className="flex items-center justify-center h-32 text-gray-500">
          <div className="text-center">
            <div className="text-3xl mb-2 opacity-50">📊</div>
            <p className="text-sm">Collecting mood data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Prepare data for chart
  const chartData = history.map((entry, index) => ({
    time: index,
    energy: entry.energy * 100,
    mood: entry.mood,
    color: moodColors[entry.mood] || moodColors.neutral,
  }));

  // Get mood transitions
  const moodTransitions: Array<{ from: string; to: string; index: number }> = [];
  for (let i = 1; i < history.length; i++) {
    if (history[i].mood !== history[i - 1].mood) {
      moodTransitions.push({
        from: history[i - 1].mood,
        to: history[i].mood,
        index: i,
      });
    }
  }

  return (
    <div className="glass rounded-2xl p-6 gradient-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold text-white">Mood Timeline</h3>
        <span className="text-xs text-gray-500">
          Last {history.length} updates
        </span>
      </div>
      
      {/* Energy Chart */}
      <div className="h-32 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" stopOpacity={0.8} />
                <stop offset="100%" stopColor="#a855f7" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" hide />
            <YAxis domain={[0, 100]} hide />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(10, 10, 15, 0.9)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '8px',
                color: 'white',
              }}
              formatter={(value: number) => [`${value.toFixed(0)}%`, 'Energy']}
              labelFormatter={(label) => `Update ${label}`}
            />
            <Area
              type="monotone"
              dataKey="energy"
              stroke="#a855f7"
              strokeWidth={2}
              fill="url(#energyGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Mood Transitions */}
      {moodTransitions.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs text-gray-500 uppercase tracking-wide">Recent Transitions</div>
          <div className="flex flex-wrap gap-2">
            {moodTransitions.slice(-5).map((transition, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1 text-xs bg-white/5 px-2 py-1 rounded-full"
              >
                <span 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: moodColors[transition.from] }}
                />
                <span className="text-gray-400">{transition.from}</span>
                <span className="text-gray-600">→</span>
                <span 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: moodColors[transition.to] }}
                />
                <span className="text-gray-300">{transition.to}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
      
      {/* Current Mood Indicator */}
      {history.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
          <span className="text-xs text-gray-500">Current Mood</span>
          <div className="flex items-center gap-2">
            <span 
              className="w-3 h-3 rounded-full animate-pulse"
              style={{ backgroundColor: moodColors[history[history.length - 1].mood] }}
            />
            <span className="font-medium capitalize text-white">
              {history[history.length - 1].mood}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

