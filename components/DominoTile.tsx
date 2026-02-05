
import React from 'react';
import { motion } from 'framer-motion';
import { Domino } from '../types';

interface Props {
  domino: Domino;
  horizontal?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  highlight?: boolean;
  faceDown?: boolean;
}

const Pips: React.FC<{ count: number }> = ({ count }) => {
  const pipMap: Record<number, number[]> = {
    0: [],
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };
  const active = pipMap[count] || [];
  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-1 w-full h-full p-1.5 bg-white rounded-sm shadow-inner">
      {Array.from({ length: 9 }).map((_, i) => (
        <div 
          key={i} 
          className={`rounded-full transition-all duration-300 ${active.includes(i) ? 'bg-red-600 scale-100' : 'bg-transparent scale-0'} w-full h-full max-w-[6px] max-h-[6px] mx-auto`} 
        />
      ))}
    </div>
  );
};

export const DominoTile: React.FC<Props> = ({ domino, horizontal, onClick, disabled, highlight, faceDown }) => {
  if (faceDown) {
    return (
      <div className={`
        ${horizontal ? 'w-20 h-10' : 'w-10 h-20'}
        bg-emerald-800 rounded-md border-2 border-emerald-600 shadow-xl
        flex items-center justify-center batik-pattern
      `}>
        <div className="w-1/2 h-1/2 border border-emerald-500/30 rounded-full opacity-20"></div>
      </div>
    );
  }

  return (
    <motion.div 
      whileHover={!disabled ? { scale: 1.05, y: -5 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={!disabled ? onClick : undefined}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`
        ${horizontal ? 'w-24 h-12 flex-row' : 'w-12 h-24 flex-col'}
        flex bg-stone-100 rounded-lg border-2 
        ${highlight ? 'border-yellow-400 ring-4 ring-yellow-400/50 shadow-[0_0_15px_rgba(251,191,36,0.5)]' : 'border-stone-400 shadow-[2px_4px_8px_rgba(0,0,0,0.3)]'}
        ${disabled ? 'opacity-40 grayscale cursor-not-allowed' : 'cursor-pointer'}
        transition-shadow relative
      `}
    >
      <div className={`${horizontal ? 'w-1/2 h-full' : 'w-full h-1/2'} p-1`}>
        <Pips count={domino[0]} />
      </div>
      <div className={`${horizontal ? 'h-full w-0.5' : 'w-full h-0.5'} bg-stone-300 mx-auto self-center`} />
      <div className={`${horizontal ? 'w-1/2 h-full' : 'w-full h-1/2'} p-1`}>
        <Pips count={domino[1]} />
      </div>
    </motion.div>
  );
};
