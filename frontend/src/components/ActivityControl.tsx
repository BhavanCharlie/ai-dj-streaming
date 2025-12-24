import { motion } from 'framer-motion';

interface Props {
  currentActivity: string;
  onActivityChange: (activity: string) => void;
}

const activities = [
  { id: 'resting', emoji: '🛋️', label: 'Resting', gradient: 'from-cyan-500/20 to-blue-600/20', activeGradient: 'from-cyan-500 to-blue-600', ring: 'ring-cyan-500/50' },
  { id: 'walking', emoji: '🚶', label: 'Walking', gradient: 'from-green-500/20 to-emerald-600/20', activeGradient: 'from-green-500 to-emerald-600', ring: 'ring-green-500/50' },
  { id: 'workout', emoji: '💪', label: 'Workout', gradient: 'from-ember/20 to-rose/20', activeGradient: 'from-ember to-rose', ring: 'ring-ember/50' },
  { id: 'focused', emoji: '🎯', label: 'Focus', gradient: 'from-violet/20 to-indigo-600/20', activeGradient: 'from-violet to-indigo-600', ring: 'ring-violet/50' },
  { id: 'stressed', emoji: '😰', label: 'Stressed', gradient: 'from-rose/20 to-red-600/20', activeGradient: 'from-rose to-red-600', ring: 'ring-rose/50' },
  { id: 'relaxed', emoji: '🧘', label: 'Relaxed', gradient: 'from-teal-500/20 to-cyan-600/20', activeGradient: 'from-teal-500 to-cyan-600', ring: 'ring-teal-500/50' },
];

export default function ActivityControl({ currentActivity, onActivityChange }: Props) {
  return (
    <div className="glass rounded-3xl p-6 gradient-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold text-white">
          Activity
        </h3>
        <span className="text-xs text-white/30 uppercase tracking-wide">Live</span>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {activities.map((activity, index) => {
          const isActive = currentActivity === activity.id;
          
          return (
            <motion.button
              key={activity.id}
              onClick={() => onActivityChange(activity.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`
                relative p-4 rounded-2xl text-center transition-all duration-300 overflow-hidden
                ${isActive 
                  ? `bg-gradient-to-br ${activity.activeGradient} shadow-depth-lg ring-2 ${activity.ring}` 
                  : `bg-gradient-to-br ${activity.gradient} hover:bg-white/10`
                }
              `}
            >
              {/* Active glow effect */}
              {isActive && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 bg-white/10"
                />
              )}
              
              <div className="relative z-10">
                <motion.span 
                  className="text-3xl block mb-2"
                  animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {activity.emoji}
                </motion.span>
                <span className={`text-sm font-display font-medium ${isActive ? 'text-white' : 'text-white/60'}`}>
                  {activity.label}
                </span>
              </div>
              
              {/* Active indicator dot */}
              {isActive && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-3 right-3 w-2 h-2 bg-white rounded-full shadow-lg"
                />
              )}
            </motion.button>
          );
        })}
      </div>
      
      {/* Quick Scenarios */}
      <div className="mt-5 pt-4 border-t border-white/10">
        <div className="text-xs text-white/30 uppercase tracking-wide mb-3">Quick Scenarios</div>
        <div className="grid grid-cols-2 gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onActivityChange('workout')}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-ember/15 to-rose/15 border border-ember/20 text-ember font-medium text-sm hover:from-ember/25 hover:to-rose/25 transition-all"
          >
            🏃 Gym Session
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onActivityChange('relaxed')}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500/15 to-blue-500/15 border border-cyan-500/20 text-info font-medium text-sm hover:from-cyan-500/25 hover:to-blue-500/25 transition-all"
          >
            🌙 Wind Down
          </motion.button>
        </div>
      </div>
    </div>
  );
}
