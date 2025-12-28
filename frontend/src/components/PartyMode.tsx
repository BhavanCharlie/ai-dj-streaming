import { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  isActive: boolean;
  onToggle: () => void;
}

interface Confetti {
  id: number;
  x: number;
  color: string;
  delay: number;
  duration: number;
}

const colors = [
  '#ff6b35', // ember
  '#e91e8c', // rose
  '#7c3aed', // violet
  '#06b6d4', // cyan
  '#facc15', // yellow
  '#10b981', // green
];

export default function PartyMode({ isActive, onToggle }: Props) {
  const confettiRef = useRef<Confetti[]>([]);
  
  // Generate confetti
  const generateConfetti = useCallback(() => {
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 3,
    }));
  }, []);

  useEffect(() => {
    if (isActive) {
      confettiRef.current = generateConfetti();
    }
  }, [isActive, generateConfetti]);

  return (
    <>
      {/* Party Mode Toggle */}
      <motion.button
        onClick={onToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`fixed bottom-6 left-6 z-50 p-4 rounded-2xl shadow-lg transition-all ${
          isActive 
            ? 'bg-gradient-to-r from-ember via-rose to-violet text-white animate-pulse' 
            : 'bg-white border border-gray-200 text-gray-700 hover:border-rose/50'
        }`}
      >
        <div className="flex items-center gap-2">
          <motion.span 
            className="text-2xl"
            animate={isActive ? { rotate: [0, 15, -15, 0] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            🎉
          </motion.span>
          <span className="font-display font-medium">Party</span>
        </div>
      </motion.button>

      {/* Confetti Effect */}
      <AnimatePresence>
        {isActive && (
          <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
            {confettiRef.current.map((confetti) => (
              <motion.div
                key={confetti.id}
                initial={{ 
                  y: -20, 
                  x: `${confetti.x}vw`,
                  rotate: 0,
                  opacity: 1 
                }}
                animate={{ 
                  y: '110vh',
                  rotate: 720,
                  opacity: [1, 1, 0]
                }}
                transition={{
                  duration: confetti.duration,
                  delay: confetti.delay,
                  repeat: Infinity,
                  ease: 'linear'
                }}
                className="absolute w-3 h-3"
                style={{
                  backgroundColor: confetti.color,
                  borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                }}
              />
            ))}
            
            {/* Disco lights effect */}
            <motion.div
              animate={{
                background: [
                  'radial-gradient(circle at 20% 20%, rgba(255, 107, 53, 0.15) 0%, transparent 50%)',
                  'radial-gradient(circle at 80% 30%, rgba(233, 30, 140, 0.15) 0%, transparent 50%)',
                  'radial-gradient(circle at 50% 80%, rgba(124, 58, 237, 0.15) 0%, transparent 50%)',
                  'radial-gradient(circle at 30% 70%, rgba(6, 182, 212, 0.15) 0%, transparent 50%)',
                  'radial-gradient(circle at 20% 20%, rgba(255, 107, 53, 0.15) 0%, transparent 50%)',
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0"
            />
            
            {/* Strobe effect */}
            <motion.div
              animate={{ opacity: [0, 0.05, 0] }}
              transition={{ duration: 0.1, repeat: Infinity, repeatDelay: 0.4 }}
              className="absolute inset-0 bg-white"
            />
          </div>
        )}
      </AnimatePresence>

      {/* Party Mode Active Banner */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="bg-gradient-to-r from-ember via-rose to-violet px-6 py-3 rounded-full shadow-lg">
              <div className="flex items-center gap-3">
                <motion.span
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="text-xl"
                >
                  🪩
                </motion.span>
                <span className="font-display font-bold text-white">PARTY MODE ACTIVE</span>
                <motion.span
                  animate={{ rotate: [0, -360] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="text-xl"
                >
                  🪩
                </motion.span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

