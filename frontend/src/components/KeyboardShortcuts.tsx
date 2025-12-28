import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onPartyToggle: () => void;
  isPlaying: boolean;
}

const shortcuts = [
  { key: 'Space', action: 'Play/Pause', icon: '⏯️' },
  { key: '→', action: 'Next Track', icon: '⏭️' },
  { key: '←', action: 'Previous Track', icon: '⏮️' },
  { key: 'P', action: 'Party Mode', icon: '🎉' },
  { key: '?', action: 'Show Shortcuts', icon: '⌨️' },
];

export default function KeyboardShortcuts({ 
  onPlayPause, 
  onNext, 
  onPrevious, 
  onPartyToggle,
  isPlaying 
}: Props) {
  const [showHelp, setShowHelp] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case ' ':
          e.preventDefault();
          onPlayPause();
          setLastAction(isPlaying ? 'Paused' : 'Playing');
          break;
        case 'ArrowRight':
          onNext();
          setLastAction('Next Track');
          break;
        case 'ArrowLeft':
          onPrevious();
          setLastAction('Previous Track');
          break;
        case 'p':
        case 'P':
          onPartyToggle();
          setLastAction('Party Mode!');
          break;
        case '?':
          setShowHelp(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPlayPause, onNext, onPrevious, onPartyToggle, isPlaying]);

  // Clear action indicator after delay
  useEffect(() => {
    if (lastAction) {
      const timer = setTimeout(() => setLastAction(null), 1500);
      return () => clearTimeout(timer);
    }
  }, [lastAction]);

  return (
    <>
      {/* Action Toast */}
      <AnimatePresence>
        {lastAction && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            className="fixed bottom-32 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="bg-gray-900 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3">
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 0.3 }}
                className="text-2xl"
              >
                {lastAction === 'Playing' ? '▶️' : 
                 lastAction === 'Paused' ? '⏸️' : 
                 lastAction === 'Next Track' ? '⏭️' : 
                 lastAction === 'Previous Track' ? '⏮️' : '🎉'}
              </motion.div>
              <span className="font-display font-medium">{lastAction}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shortcut Help Button */}
      <motion.button
        onClick={() => setShowHelp(prev => !prev)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 left-24 z-50 p-3 rounded-xl bg-white border border-gray-200 text-gray-700 hover:border-violet/50 shadow-lg"
      >
        <span className="text-lg">⌨️</span>
      </motion.button>

      {/* Shortcuts Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHelp(false)}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-80"
            >
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-violet to-rose p-5">
                  <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
                    <span>⌨️</span> Keyboard Shortcuts
                  </h3>
                </div>
                
                <div className="p-5 space-y-3">
                  {shortcuts.map((shortcut, index) => (
                    <motion.div
                      key={shortcut.key}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{shortcut.icon}</span>
                        <span className="text-gray-700">{shortcut.action}</span>
                      </div>
                      <kbd className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg font-mono text-sm">
                        {shortcut.key}
                      </kbd>
                    </motion.div>
                  ))}
                </div>
                
                <div className="p-4 border-t border-gray-100 text-center">
                  <button
                    onClick={() => setShowHelp(false)}
                    className="text-gray-500 hover:text-violet transition-colors"
                  >
                    Press <kbd className="px-2 py-0.5 bg-gray-100 rounded mx-1">?</kbd> or click to close
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

