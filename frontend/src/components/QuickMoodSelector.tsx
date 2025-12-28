import { motion } from 'framer-motion';

interface Props {
  onMoodSelect: (mood: string) => void;
  currentMood?: string;
}

const moods = [
  { id: 'energetic', emoji: '⚡', label: 'Energetic', color: 'from-orange-400 to-red-500' },
  { id: 'happy', emoji: '✨', label: 'Happy', color: 'from-yellow-400 to-orange-400' },
  { id: 'calm', emoji: '🌊', label: 'Calm', color: 'from-cyan-400 to-blue-500' },
  { id: 'focused', emoji: '🎯', label: 'Focused', color: 'from-violet to-indigo-600' },
  { id: 'romantic', emoji: '💫', label: 'Romantic', color: 'from-pink-400 to-rose-500' },
  { id: 'nostalgic', emoji: '🌅', label: 'Nostalgic', color: 'from-amber-400 to-orange-500' },
];

export default function QuickMoodSelector({ onMoodSelect, currentMood }: Props) {
  const handleClick = (moodId: string) => {
    console.log('🎯 Mood selected:', moodId, '| Current:', currentMood);
    onMoodSelect(moodId);
  };

  return (
    <div className="glass rounded-3xl p-5 gradient-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold text-gray-900">Quick Mood</h3>
        <span className="text-xs text-gray-400 uppercase tracking-wide">
          {currentMood ? `✓ ${currentMood}` : 'Override'}
        </span>
      </div>
      
      <p className="text-xs text-gray-500 mb-4">
        Instantly switch the vibe - the AI will adapt the playlist
      </p>
      
      <div className="grid grid-cols-3 gap-2 relative z-10">
        {moods.map((mood, index) => {
          const isActive = currentMood === mood.id;
          
          return (
            <motion.button
              key={mood.id}
              onClick={() => handleClick(mood.id)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.08, y: -3 }}
              whileTap={{ scale: 0.95 }}
              style={{ cursor: 'pointer', zIndex: 10 }}
              className={`
                relative p-3 rounded-xl text-center transition-all duration-300 pointer-events-auto
                ${isActive 
                  ? `bg-gradient-to-br ${mood.color} shadow-lg ring-2 ring-white ring-offset-2` 
                  : 'bg-gray-50 hover:bg-gray-100 border border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <motion.span 
                className="text-2xl block mb-1"
                animate={isActive ? { 
                  rotate: [0, -10, 10, -10, 0],
                  scale: [1, 1.2, 1]
                } : {}}
                transition={{ duration: 0.5 }}
              >
                {mood.emoji}
              </motion.span>
              <span className={`text-xs font-medium ${isActive ? 'text-white' : 'text-gray-600'}`}>
                {mood.label}
              </span>
              
              {isActive && (
                <motion.div
                  layoutId="moodIndicator"
                  className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full shadow-md"
                />
              )}
            </motion.button>
          );
        })}
      </div>
      
      {/* Mood tip */}
      <div className="mt-4 p-3 bg-gradient-to-r from-violet/5 to-rose/5 rounded-xl border border-violet/10">
        <p className="text-xs text-gray-600">
          💡 <strong>Tip:</strong> Your biometrics still influence the music, but this gives a gentle nudge!
        </p>
      </div>
    </div>
  );
}

