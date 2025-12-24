import { motion } from 'framer-motion';

interface Props {
  currentActivity: string;
  onActivityChange: (activity: string) => void;
}

const activities = [
  { id: 'resting', emoji: '🛋️', label: 'Resting', color: 'from-blue-400 to-cyan-500' },
  { id: 'walking', emoji: '🚶', label: 'Walking', color: 'from-green-400 to-emerald-500' },
  { id: 'workout', emoji: '💪', label: 'Workout', color: 'from-orange-400 to-red-500' },
  { id: 'focused', emoji: '🎯', label: 'Focus', color: 'from-purple-400 to-indigo-500' },
  { id: 'stressed', emoji: '😰', label: 'Stressed', color: 'from-red-400 to-pink-500' },
  { id: 'relaxed', emoji: '🧘', label: 'Relaxed', color: 'from-teal-400 to-cyan-500' },
];

export default function ActivityControl({ currentActivity, onActivityChange }: Props) {
  return (
    <div className="glass rounded-2xl p-6 gradient-border">
      <h3 className="font-display text-lg font-semibold text-white mb-4">
        Simulate Activity
      </h3>
      <p className="text-xs text-gray-500 mb-4">
        Click to simulate different activities and see how the music adapts
      </p>
      
      <div className="grid grid-cols-2 gap-3">
        {activities.map((activity) => {
          const isActive = currentActivity === activity.id;
          
          return (
            <motion.button
              key={activity.id}
              onClick={() => onActivityChange(activity.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                relative p-4 rounded-xl text-center transition-all duration-300
                ${isActive 
                  ? `bg-gradient-to-br ${activity.color} shadow-lg` 
                  : 'bg-white/5 hover:bg-white/10 border border-white/10'
                }
              `}
            >
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute inset-0 rounded-xl bg-white/20"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              
              <div className="relative z-10">
                <span className="text-2xl mb-2 block">{activity.emoji}</span>
                <span className={`text-sm font-medium ${isActive ? 'text-white' : 'text-gray-400'}`}>
                  {activity.label}
                </span>
              </div>
              
              {isActive && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full"
                />
              )}
            </motion.button>
          );
        })}
      </div>
      
      {/* Quick presets */}
      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="text-xs text-gray-500 mb-2">Quick Scenarios</div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              onActivityChange('workout');
              // Could trigger a sequence of changes
            }}
            className="flex-1 py-2 px-3 text-xs rounded-lg bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-400 hover:from-orange-500/30 hover:to-red-500/30 transition-colors"
          >
            🏃 Start Gym Session
          </button>
          <button
            onClick={() => {
              onActivityChange('relaxed');
            }}
            className="flex-1 py-2 px-3 text-xs rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 hover:from-cyan-500/30 hover:to-blue-500/30 transition-colors"
          >
            🌙 Wind Down
          </button>
        </div>
      </div>
    </div>
  );
}

