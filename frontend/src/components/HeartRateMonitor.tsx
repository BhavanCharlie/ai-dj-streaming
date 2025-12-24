import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { useState, useEffect } from 'react';

interface Props {
  heartRate: number;
  hrv: number;
  activity: string;
  onHeartRateChange: (hr: number) => void;
}

const zoneConfig = {
  rest: { label: 'Resting', color: 'from-cyan-500 to-blue-500', textColor: 'text-cyan-400', range: [0, 90] },
  light: { label: 'Light', color: 'from-green-500 to-emerald-500', textColor: 'text-green-400', range: [90, 110] },
  moderate: { label: 'Moderate', color: 'from-yellow-500 to-amber-500', textColor: 'text-yellow-400', range: [110, 130] },
  hard: { label: 'Hard', color: 'from-orange-500 to-red-500', textColor: 'text-orange-400', range: [130, 150] },
  max: { label: 'Maximum', color: 'from-red-500 to-rose-600', textColor: 'text-red-400', range: [150, 200] },
};

function getZone(hr: number) {
  if (hr >= 150) return 'max';
  if (hr >= 130) return 'hard';
  if (hr >= 110) return 'moderate';
  if (hr >= 90) return 'light';
  return 'rest';
}

export default function HeartRateMonitor({ heartRate, hrv, activity, onHeartRateChange }: Props) {
  const [history, setHistory] = useState<Array<{ hr: number; time: number }>>([]);
  const [isManualMode, setIsManualMode] = useState(false);
  
  useEffect(() => {
    setHistory(prev => [...prev.slice(-40), { hr: heartRate, time: Date.now() }]);
  }, [heartRate]);
  
  const zone = getZone(heartRate);
  const config = zoneConfig[zone];
  const beatDuration = 60 / heartRate;

  return (
    <div className="glass rounded-3xl p-6 gradient-border relative overflow-hidden">
      {/* Subtle pulse background */}
      <motion.div
        animate={{ opacity: [0.1, 0.2, 0.1] }}
        transition={{ duration: beatDuration, repeat: Infinity }}
        className="absolute inset-0 bg-gradient-to-br from-ember/20 to-transparent"
      />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display text-lg font-semibold text-white">Biometrics</h3>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsManualMode(!isManualMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isManualMode 
                ? 'bg-ember text-white shadow-glow-ember' 
                : 'bg-white/5 text-white/50 hover:bg-white/10'
            }`}
          >
            {isManualMode ? '● Manual' : 'Auto'}
          </motion.button>
        </div>
        
        {/* Heart Rate Display */}
        <div className="flex items-center justify-center gap-6 mb-6">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ 
              duration: beatDuration,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="relative"
          >
            <span className="text-5xl filter drop-shadow-lg">❤️</span>
            {/* Pulse rings */}
            <motion.div
              animate={{ scale: [1, 2], opacity: [0.5, 0] }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
              className="absolute inset-0 rounded-full border-2 border-red-500"
            />
          </motion.div>
          
          <div className="text-center">
            <motion.div 
              key={heartRate}
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="font-display text-6xl font-bold text-white leading-none"
            >
              {heartRate}
            </motion.div>
            <div className="text-white/40 text-sm uppercase tracking-wider mt-1">BPM</div>
          </div>
        </div>
        
        {/* Heart Rate Zone */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <motion.div 
            key={zone}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`px-4 py-2 rounded-xl bg-gradient-to-r ${config.color} flex items-center gap-2`}
          >
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="font-display font-semibold text-white text-sm">{config.label} Zone</span>
          </motion.div>
        </div>
        
        {/* Heart Rate Chart */}
        <div className="h-20 mb-6 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient id="hrGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff6b35" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#ff6b35" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area 
                type="monotone" 
                dataKey="hr" 
                stroke="#ff6b35" 
                strokeWidth={2}
                fill="url(#hrGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/40 uppercase tracking-wide mb-1">HRV</div>
            <div className="font-display text-2xl font-bold text-info">{hrv.toFixed(0)}<span className="text-sm font-normal ml-1">ms</span></div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/40 uppercase tracking-wide mb-1">Activity</div>
            <div className="font-display text-lg font-semibold text-ember capitalize truncate">{activity}</div>
          </div>
        </div>
        
        {/* Manual Control Slider */}
        {isManualMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="pt-4 border-t border-white/10"
          >
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs text-white/40 uppercase tracking-wide">
                Simulate Heart Rate
              </label>
              <span className="font-mono text-sm text-ember">{heartRate} BPM</span>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 h-2 mt-[7px] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 via-yellow-500 via-orange-500 to-red-500 opacity-30" />
                <motion.div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 via-yellow-500 via-orange-500 to-red-500"
                  style={{ width: `${((heartRate - 50) / 130) * 100}%` }}
                />
              </div>
              <input
                type="range"
                min="50"
                max="180"
                value={heartRate}
                onChange={(e) => onHeartRateChange(parseInt(e.target.value))}
                className="relative w-full h-4 bg-transparent appearance-none cursor-pointer z-10"
              />
            </div>
            
            <div className="flex justify-between text-xs text-white/30 mt-2">
              <span>50 Rest</span>
              <span>180 Max</span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
