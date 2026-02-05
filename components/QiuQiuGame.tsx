
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Domino, QiuQiuState, Language } from '../types';
import { shuffleAndDeal, getQiuQiuResult } from '../services/gameLogic';
import { DominoTile } from './DominoTile';
import { EmoteOverlay } from './EmoteOverlay';
import { LogOut, Coins, Info, RefreshCcw, Trophy } from 'lucide-react';
import { TEXTS } from '../constants';

const INITIAL_CHIPS = 500000;
const BOT_DATA = [
  { name: "Andi", seed: "Andi" },
  { name: "Budi", seed: "Budi" },
  { name: "Citra", seed: "Citra" }
];

export const QiuQiuGame: React.FC<{ onExit: () => void, lang: Language }> = ({ onExit, lang }) => {
  const t = TEXTS[lang];
  const [state, setState] = useState<QiuQiuState & { isDealing?: boolean }>({
    playerHand: [],
    aiHands: [[], [], []],
    playerChips: INITIAL_CHIPS,
    aiChips: [INITIAL_CHIPS, INITIAL_CHIPS, INITIAL_CHIPS],
    pot: 0,
    groups: [0, 0],
    status: 'dealing',
    currentTurn: 0,
    lastAction: 'Selamat datang!',
    isDealing: false
  });

  const [showDetails, setShowDetails] = useState(false);

  const startRound = useCallback(() => {
    setState(s => ({ ...s, status: 'dealing', isDealing: true }));
    
    setTimeout(() => {
      const { hands } = shuffleAndDeal(4, 4);
      const ante = 10000;
      
      setState(prev => ({
        ...prev,
        playerHand: hands[0],
        aiHands: hands.slice(1),
        playerChips: prev.playerChips - ante,
        aiChips: prev.aiChips.map(c => c - ante),
        pot: ante * 4,
        groups: getQiuQiuResult(hands[0]).scores,
        status: 'betting',
        currentTurn: 0,
        lastAction: 'Round started! Ante 10k.',
        isDealing: false
      }));
    }, 1500);
  }, []);

  useEffect(() => {
    startRound();
  }, [startRound]);

  const handleAction = (action: 'check' | 'raise' | 'fold') => {
    if (state.status !== 'betting' || state.currentTurn !== 0) return;

    if (action === 'fold') {
      setState(s => ({ ...s, status: 'ended', lastAction: 'Anda Fold.', currentTurn: -1 }));
      return;
    }

    const betAmount = action === 'raise' ? 50000 : 0;
    
    setState(s => ({
      ...s,
      playerChips: s.playerChips - betAmount,
      pot: s.pot + betAmount,
      currentTurn: 1,
      lastAction: action === 'raise' ? 'Raise 50k!' : 'Check.'
    }));
  };

  useEffect(() => {
    if (state.status === 'betting' && state.currentTurn !== 0 && state.currentTurn !== -1) {
      const timer = setTimeout(() => {
        const aiIdx = state.currentTurn - 1;
        const result = getQiuQiuResult(state.aiHands[aiIdx]);
        let action = 'check';
        let bet = 0;

        if (result.type !== 'NORMAL' || result.scores[0] + result.scores[1] > 12) {
          action = 'raise';
          bet = 50000;
        }

        setState(s => {
          const nextTurn = (s.currentTurn + 1) % 4;
          return {
            ...s,
            aiChips: s.aiChips.map((c, i) => i === aiIdx ? c - bet : c),
            pot: s.pot + bet,
            currentTurn: nextTurn,
            status: nextTurn === 0 ? 'showdown' : 'betting',
            lastAction: `${BOT_DATA[aiIdx].name} ${action}.`
          };
        });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.currentTurn, state.status, state.aiHands]);

  useEffect(() => {
    if (state.status === 'showdown') {
      const timer = setTimeout(() => {
        const pResult = getQiuQiuResult(state.playerHand);
        const pScore = pResult.scores[0] * 10 + pResult.scores[1];
        
        const aiScores = state.aiHands.map(h => {
          const r = getQiuQiuResult(h);
          return r.scores[0] * 10 + r.scores[1];
        });
        const maxAi = Math.max(...aiScores);
        const winnerIdx = pScore >= maxAi ? 0 : aiScores.indexOf(maxAi) + 1;
        const winnerName = winnerIdx === 0 ? 'Player' : BOT_DATA[winnerIdx - 1].name;
        
        setState(s => ({
          ...s,
          status: 'ended',
          lastAction: winnerIdx === 0 ? t.jackpot : `${winnerName} Win Pot.`,
          playerChips: winnerIdx === 0 ? s.playerChips + s.pot : s.playerChips,
          aiChips: s.aiChips.map((c, i) => winnerIdx === i + 1 ? c + s.pot : c),
          pot: 0
        }));
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [state.status, state.playerHand, state.aiHands, t.jackpot]);

  return (
    <div className="flex flex-col h-screen bg-[#2a1a0a] text-white relative overflow-hidden font-sans">
      <EmoteOverlay />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')] opacity-10"></div>

      {/* Header */}
      <div className="z-20 p-4 flex justify-between items-center bg-black/40 backdrop-blur-xl border-b border-amber-900/30">
        <div className="flex items-center gap-4">
          <button onClick={onExit} className="p-2 bg-red-600/20 hover:bg-red-600/40 rounded-full transition-all border border-red-500/30">
            <LogOut size={20} />
          </button>
          <div className="hidden sm:block">
            <h2 className="text-xl font-black italic tracking-tighter text-amber-500 uppercase" style={{ fontFamily: 'Bungee' }}>{t.qiuqiuTitle}</h2>
          </div>
        </div>

        <div className="flex flex-col items-center px-10 py-1 rounded-3xl bg-amber-900/20 border border-amber-500/20 shadow-inner">
           <span className="text-[10px] uppercase font-black text-amber-500/60 tracking-widest">Total Pot</span>
           <span className="text-2xl font-black text-yellow-400 tabular-nums">
             Rp {state.pot.toLocaleString('id-ID')}
           </span>
        </div>

        <div className="bg-amber-950/60 px-4 py-2 rounded-2xl border border-amber-500/30 flex items-center gap-2 shadow-lg">
           <Coins size={18} className="text-yellow-500" />
           <span className="font-black text-sm text-yellow-200">Rp {state.playerChips.toLocaleString('id-ID')}</span>
        </div>
      </div>

      <div className="flex-1 relative p-6">
        {/* Opponents */}
        <div className="absolute top-10 left-0 right-0 flex justify-around px-12">
          {[0, 1, 2].map(i => (
            <div key={i} className={`flex flex-col items-center transition-all duration-500 ${state.currentTurn === i+1 ? 'scale-110' : 'opacity-40'}`}>
              <div className="relative">
                <div className={`w-16 h-16 rounded-full border-4 ${state.currentTurn === i+1 ? 'border-yellow-400 shadow-[0_0_20px_rgba(251,191,36,0.4)]' : 'border-amber-900'} overflow-hidden bg-amber-800`}>
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${BOT_DATA[i].seed}`} alt="avatar" />
                </div>
                {state.currentTurn === i+1 && (
                  <div className="absolute -bottom-2 bg-yellow-400 text-black text-[8px] font-black px-2 py-0.5 rounded-full uppercase">{t.thinking}</div>
                )}
              </div>
              <p className="mt-2 font-black text-[10px] uppercase text-amber-200">{BOT_DATA[i].name}</p>
              
              <div className="flex gap-0.5 mt-2">
                {state.status === 'showdown' || state.status === 'ended' ? (
                   state.aiHands[i].map((t, idx) => (
                     <div key={idx} className="scale-50 -mx-3.5"><DominoTile domino={t} /></div>
                   ))
                ) : (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="w-5 h-8 bg-amber-950 rounded-sm border border-amber-800 shadow-sm batik-pattern"></div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Center Info */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-10 w-full px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={state.lastAction}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              className="inline-block px-10 py-4 bg-black/70 backdrop-blur-2xl border border-amber-500/30 rounded-full shadow-2xl"
            >
              <p className="text-base font-black text-amber-400 tracking-tight uppercase italic">
                {state.lastAction}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Player Bottom Area */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-6 w-full max-lg">
          <div className={`relative p-5 rounded-[2.5rem] border-2 transition-all duration-500 ${state.currentTurn === 0 ? 'bg-amber-600/10 border-yellow-400 shadow-[0_0_50px_rgba(251,191,36,0.1)]' : 'bg-black/40 border-amber-900/50'}`}>
            <div className="flex gap-6 items-center">
              <div className="flex flex-col items-center gap-1">
                <div className="flex gap-1.5 bg-black/40 p-2 rounded-2xl">
                  <DominoTile domino={state.playerHand[0] || [0,0]} />
                  <DominoTile domino={state.playerHand[1] || [0,0]} />
                </div>
                <div className="w-8 h-8 flex items-center justify-center bg-red-600 text-white font-black rounded-full border-2 border-white shadow-lg text-sm">
                  {state.groups[0]}
                </div>
              </div>
              
              <div className="h-20 w-px bg-amber-500/20"></div>

              <div className="flex flex-col items-center gap-1">
                <div className="flex gap-1.5 bg-black/40 p-2 rounded-2xl">
                  <DominoTile domino={state.playerHand[2] || [0,0]} />
                  <DominoTile domino={state.playerHand[3] || [0,0]} />
                </div>
                <div className="w-8 h-8 flex items-center justify-center bg-red-600 text-white font-black rounded-full border-2 border-white shadow-lg text-sm">
                  {state.groups[1]}
                </div>
              </div>
            </div>

            {state.currentTurn === 0 && state.status === 'betting' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-yellow-400 text-black font-black px-4 py-0.5 rounded-full text-[10px] animate-bounce">
                {t.yourTurn}
              </div>
            )}
          </div>

          <div className="flex gap-3 w-full justify-center">
            {state.status === 'betting' && state.currentTurn === 0 ? (
              <>
                <ActionButton label="FOLD" color="bg-red-700" onClick={() => handleAction('fold')} />
                <ActionButton label="CHECK" color="bg-blue-700" onClick={() => handleAction('check')} />
                <ActionButton label="RAISE 50k" color="bg-green-700" onClick={() => handleAction('raise')} />
              </>
            ) : state.status === 'ended' ? (
              <motion.button 
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                onClick={startRound}
                className="bg-yellow-500 text-black font-black py-4 px-12 rounded-2xl text-lg shadow-2xl flex items-center gap-2 hover:bg-yellow-400 active:translate-y-1 transition-all"
              >
                <Trophy size={20}/> {t.mainLagi}
              </motion.button>
            ) : null}
          </div>
        </div>
      </div>

      <button onClick={() => setShowDetails(true)} className="absolute bottom-6 right-6 p-3 bg-amber-900/40 rounded-full border border-amber-500/30 text-amber-200">
        <Info size={20} />
      </button>

      <AnimatePresence>
        {showDetails && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-black/95 backdrop-blur-2xl p-8 flex flex-col items-center justify-center"
          >
            <h3 className="text-3xl font-black text-amber-500 mb-8 italic uppercase" style={{ fontFamily: 'Bungee' }}>{t.guide}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl w-full">
              <SpecialItem name="6 DEVIL" desc="4 Kartu dengan total 6 pips." color="text-red-500" />
              <SpecialItem name="TWIN BALAK" desc="Semua kartu adalah kembar." color="text-yellow-500" />
              <SpecialItem name="MURNI BESAR" desc="Total pips 39 atau lebih." color="text-blue-500" />
              <SpecialItem name="MURNI KECIL" desc="Total pips 9 atau kurang." color="text-emerald-500" />
            </div>
            <button onClick={() => setShowDetails(false)} className="mt-12 bg-amber-600 text-white px-12 py-3 rounded-xl font-bold hover:bg-amber-500 uppercase">Close</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-4 left-4 flex items-center gap-2 opacity-20 text-[8px] font-mono uppercase tracking-[0.2em]">
        <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
        Encrypted P2P Connection
      </div>
    </div>
  );
};

const ActionButton = ({ label, color, onClick }: any) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`${color} text-white font-black py-3 px-6 rounded-xl shadow-lg border-b-4 border-black/30 hover:brightness-110 transition-all text-xs`}
  >
    {label}
  </motion.button>
);

const SpecialItem = ({ name, desc, color }: any) => (
  <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col">
    <h4 className={`text-lg font-black ${color}`}>{name}</h4>
    <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider">{desc}</p>
  </div>
);
