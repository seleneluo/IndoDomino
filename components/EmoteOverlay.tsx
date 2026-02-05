
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { INDO_SLANG } from '../constants';

interface Emote {
  id: number;
  text: string;
  x: number;
  y: number;
}

export const EmoteOverlay: React.FC = () => {
  const [activeEmotes, setActiveEmotes] = useState<Emote[]>([]);
  const [showPicker, setShowPicker] = useState(false);

  const spawnEmote = (text: string) => {
    const newEmote = {
      id: Date.now(),
      text,
      x: 30 + Math.random() * 40, // Random percentage for spread
      y: 70 + Math.random() * 10
    };
    setActiveEmotes(prev => [...prev, newEmote]);
    setShowPicker(false);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveEmotes(prev => prev.filter(e => Date.now() - e.id < 3000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* Floating Emotes Area */}
      <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        <AnimatePresence>
          {activeEmotes.map(emote => (
            <motion.div
              key={emote.id}
              initial={{ opacity: 0, y: 0, scale: 0.5 }}
              animate={{ opacity: 1, y: -200, scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 3, ease: "easeOut" }}
              style={{ left: `${emote.x}%`, bottom: `20%` }}
              className="absolute bg-yellow-400 text-black font-black px-4 py-2 rounded-full shadow-2xl border-4 border-white"
            >
              {emote.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Emote Picker Trigger */}
      <div className="fixed bottom-32 right-6 z-[110]">
        <button 
          onClick={() => setShowPicker(!showPicker)}
          className="w-14 h-14 bg-yellow-500 text-black rounded-full shadow-2xl border-4 border-white flex items-center justify-center hover:scale-110 transition-transform"
        >
          <span className="text-2xl">😊</span>
        </button>

        <AnimatePresence>
          {showPicker && (
            <motion.div 
              initial={{ scale: 0, opacity: 0, x: 20, y: 20 }}
              animate={{ scale: 1, opacity: 1, x: -120, y: -180 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute bg-black/80 backdrop-blur-xl p-4 rounded-3xl border border-white/20 grid grid-cols-2 gap-2 w-48 shadow-2xl"
            >
              {INDO_SLANG.map((s, i) => (
                <button 
                  key={i} 
                  onClick={() => spawnEmote(s)}
                  className="bg-emerald-600/50 hover:bg-emerald-500 text-[10px] p-2 rounded-xl font-bold transition-colors"
                >
                  {s}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};
