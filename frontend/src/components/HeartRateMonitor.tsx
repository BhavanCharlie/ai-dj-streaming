import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';

interface Props {
  heartRate: number;
  hrv: number;
  activity: string;
  onHeartRateChange: (hr: number) => void;
}

export default function HeartRateMonitor({ heartRate, hrv, activity, onHeartRateChange }: Props) {
  const [history, setHistory] = useState<Array<{ hr: number }>>([]);
  const [isManualMode, setIsManualMode] = useState(false);
  
  useEffect(() => {
    setHistory(prev => [...prev.slice(-30), { hr: heartRate }]);
  }, [heartRate]);
  
  // Determine heart color based on rate
  const getHeartColor = () => {
    if (heartRate > 140) return 'text-ai-red';
    if (heartRate > 100) return 'text-ai-orange';
    if (heartRate > 80) return 'text-ai-pink';
    return 'text-ai-green';
  };
  
  // Determine animation speed based on heart rate
  const getAnimationDuration = () => {
    return 60 / heartRate; // seconds per beat
  };
  
  const getZoneLabel = () => {
    if (heartRate > 150) return { label: 'Max Effort', color: 'bg-red-500' };
    if (heartRate > 130) return { label: 'Hard', color: 'bg-orange-500' };
    if (heartRate > 110) return { label: 'Moderate', color: 'bg-yellow-500' };
    if (heartRate > 90) return { label: 'Light', color: 'bg-green-500' };
    return { label: 'Rest', color: 'bg-blue-500' };
  };
  
  const zone = getZoneLabel();

  return (
    <div className="glass rounded-2xl p-6 gradient-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold text-white">Biometrics</h3>
        <button
          onClick={() => setIsManualMode(!isManualMode)}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            isManualMode ? 'bg-ai-purple text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'
          }`}
        >
          {isManualMode ? 'Manual' : 'Auto'}
        </button>
      </div>
      
      {/* Heart Rate Display */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ 
            duration: getAnimationDuration(),
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={`text-5xl ${getHeartColor()}`}
        >
          ❤️
        </motion.div>
        
        <div className="text-center">
          <motion.div 
            key={heartRate}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-display text-5xl font-bold text-white"
          >
            {heartRate}
          </motion.div>
          <div className="text-gray-400 text-sm">BPM</div>
        </div>
      </div>
      
      {/* Heart Rate Zone */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <div className={`w-3 h-3 rounded-full ${zone.color}`} />
        <span className="text-sm font-medium text-gray-300">{zone.label} Zone</span>
      </div>
      
      {/* Mini Chart */}
      <div className="h-16 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history}>
            <Line 
              type="monotone" 
              dataKey="hr" 
              stroke="#a855f7" 
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      {/* HRV */}
      <div className="flex justify-between items-center mb-4 p-3 bg-white/5 rounded-xl">
        <div>
          <div className="text-xs text-gray-500 uppercase tracking-wide">HRV</div>
          <div className="font-display text-xl font-semibold text-white">{hrv.toFixed(0)}ms</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500 uppercase tracking-wide">Activity</div>
          <div className="font-medium text-ai-cyan capitalize">{activity}</div>
        </div>
      </div>
      
      {/* Manual Control Slider */}
      {isManualMode && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4"
        >
          <label className="text-xs text-gray-400 uppercase tracking-wide mb-2 block">
            Simulate Heart Rate
          </label>
          <input
            type="range"
            min="50"
            max="180"
            value={heartRate}
            onChange={(e) => onHeartRateChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gradient-to-r from-ai-green via-ai-orange to-ai-red rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>50</span>
            <span>180</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}

