import { motion } from 'framer-motion';

interface Props {
  currentLocation: string;
  onLocationChange: (location: string) => void;
}

const locations = [
  { id: 'home', emoji: '🏠', label: 'Home', description: 'Relaxed vibes', color: 'text-cyan-400' },
  { id: 'gym', emoji: '🏋️', label: 'Gym', description: 'High energy', color: 'text-ember' },
  { id: 'office', emoji: '💼', label: 'Office', description: 'Focus mode', color: 'text-violet' },
  { id: 'commute', emoji: '🚗', label: 'Commute', description: 'Road vibes', color: 'text-yellow-400' },
  { id: 'cafe', emoji: '☕', label: 'Café', description: 'Chill atmosphere', color: 'text-amber-400' },
  { id: 'party', emoji: '🎉', label: 'Party', description: 'Dance time', color: 'text-rose' },
];

export default function LocationControl({ currentLocation, onLocationChange }: Props) {
  const currentLoc = locations.find(l => l.id === currentLocation) || locations[0];
  
  return (
    <div className="glass rounded-3xl p-6 gradient-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold text-gray-900">
          Location
        </h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs text-green-600">Active</span>
        </div>
      </div>
      
      {/* Location Grid */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {locations.map((location, index) => {
          const isActive = currentLocation === location.id;
          
          return (
            <motion.button
              key={location.id}
              onClick={() => onLocationChange(location.id)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className={`
                relative p-3 rounded-xl text-center transition-all duration-300
                ${isActive 
                  ? 'bg-violet/10 ring-2 ring-violet/30 shadow-md' 
                  : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
                }
              `}
            >
              <motion.span 
                className="text-2xl block mb-1"
                animate={isActive ? { y: [0, -3, 0] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {location.emoji}
              </motion.span>
              <span className={`text-xs font-medium block ${isActive ? location.color : 'text-gray-500'}`}>
                {location.label}
              </span>
              
              {isActive && (
                <motion.div
                  layoutId="locationRing"
                  className="absolute inset-0 rounded-xl ring-2 ring-ember/40"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
      
      {/* Current Location Display */}
      <motion.div 
        key={currentLocation}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 bg-gray-50 rounded-xl border border-gray-200"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
            <span className="text-2xl">{currentLoc.emoji}</span>
          </div>
          <div className="flex-1">
            <div className={`font-display font-semibold ${currentLoc.color}`}>
              {currentLoc.label}
            </div>
            <div className="text-xs text-gray-500">
              {currentLoc.description}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 bg-success rounded-full"
            />
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              className="w-1.5 h-1.5 bg-success/60 rounded-full"
            />
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              className="w-1.5 h-1.5 bg-success/30 rounded-full"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
