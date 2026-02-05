
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Domino, GameState, Language } from '../types';
import { shuffleAndDeal, canPlay } from '../services/gameLogic';
import { DominoTile } from './DominoTile';
import { EmoteOverlay } from './EmoteOverlay';
import { ChevronLeft, ChevronRight, Hash, LogOut, RefreshCw, AlertCircle } from 'lucide-react';
import { TEXTS } from '../constants';

const BOT_DATA = [
  { name: "Andi", seed: "Andi" },
  { name: "Budi", seed: "Budi" },
  { name: "Citra", seed: "Citra" }
];

export const GapleGame: React.FC<{ onExit: () => void, lang: Language }> = ({ onExit, lang }) => {
  const t = TEXTS[lang];
  const [state, setState] = useState<GameState>({
    playerHand: [],
    aiHands: [],
    board: [],
    turn: 0,
    status: 'playing',
    history: ["Game started!"],
  });

  const boardRef = useRef<HTMLDivElement>(null);
  const isAiThinking = useRef(false);

  const initGame = useCallback(() => {
    const { hands } = shuffleAndDeal(4, 7);
    isAiThinking.current = false;
    setState({
      playerHand: hands[0],
      aiHands: hands.slice(1),
      board: [],
      turn: 0,
      status: 'playing',
      winner: undefined,
      history: [lang === 'zh' ? '游戏开始！' : "Game started!"],
    });
  }, [lang]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (boardRef.current) {
      boardRef.current.scrollLeft = (boardRef.current.scrollWidth - boardRef.current.clientWidth) / 2;
    }
  }, [state.board]);

  const addLog = (msg: string) => {
    setState(s => ({ ...s, history: [msg, ...s.history].slice(0, 5) }));
  };

  const checkGameOver = useCallback((currentBoard: Domino[], playerH: Domino[], aiH: Domino[][]) => {
    if (playerH.length === 0) return 'You';
    const finishedAi = aiH.findIndex(h => h.length === 0);
    if (finishedAi !== -1) return BOT_DATA[finishedAi].name;

    const allPlayers = [playerH, ...aiH];
    const canAnyPlayerMove = allPlayers.some(hand => 
      hand.some(tile => canPlay(tile, currentBoard))
    );

    if (!canAnyPlayerMove && currentBoard.length > 0) {
      const scores = allPlayers.map(hand => 
        hand.reduce((acc, t) => acc + t[0] + t[1], 0)
      );
      const minScore = Math.min(...scores);
      const winnerIdx = scores.indexOf(minScore);
      return winnerIdx === 0 ? 'You (Win by Score)' : `${BOT_DATA[winnerIdx - 1].name} (Win by Score)`;
    }

    return null;
  }, []);

  const handlePlay = (tile: Domino, side: 'left' | 'right') => {
    if (state.turn !== 0 || state.status !== 'playing' || isAiThinking.current) return;

    const leftEnd = state.board.length > 0 ? state.board[0][0] : null;
    const rightEnd = state.board.length > 0 ? state.board[state.board.length - 1][1] : null;

    let finalTile = [...tile] as Domino;
    if (side === 'left' && leftEnd !== null) {
       if (finalTile[1] !== leftEnd) finalTile.reverse();
    } else if (side === 'right' && rightEnd !== null) {
       if (finalTile[0] !== rightEnd) finalTile.reverse();
    }

    const newBoard = side === 'left' ? [finalTile, ...state.board] : [...state.board, finalTile];
    const newHand = state.playerHand.filter(t => t !== tile);
    const winner = checkGameOver(newBoard, newHand, state.aiHands);

    setState(s => ({
      ...s,
      playerHand: newHand,
      board: newBoard,
      turn: 1,
      status: winner ? 'ended' : 'playing',
      winner: winner || undefined,
      history: [`Anda: [${tile[0]}|${tile[1]}]`, ...s.history].slice(0, 5)
    }));
  };

  // AI turn handling
  useEffect(() => {
    if (state.turn !== 0 && state.status === 'playing' && !isAiThinking.current) {
      isAiThinking.current = true;

      const timer = setTimeout(() => {
        setState(s => {
          // Verify it's still AI's turn inside the state update
          if (s.turn === 0 || s.status !== 'playing') {
            isAiThinking.current = false;
            return s;
          }

          const aiIdx = s.turn - 1;
          const aiHand = s.aiHands[aiIdx];
          let playedTile: Domino | null = null;
          let side: 'left' | 'right' = 'right';

          for (const tile of aiHand) {
            const pos = canPlay(tile, s.board);
            if (pos) {
              playedTile = tile;
              side = pos === 'both' ? 'right' : pos;
              break;
            }
          }

          let nextBoard = s.board;
          let nextAiHands = [...s.aiHands];
          let nextHistory = s.history;

          if (playedTile) {
            const leftEnd = s.board.length > 0 ? s.board[0][0] : null;
            let finalTile = [...playedTile] as Domino;
            if (side === 'left' && leftEnd !== null) {
              if (finalTile[1] !== leftEnd) finalTile.reverse();
            } else {
              const rightEnd = s.board.length > 0 ? s.board[s.board.length - 1][1] : null;
              if (rightEnd !== null && finalTile[0] !== rightEnd) finalTile.reverse();
            }

            nextBoard = side === 'left' ? [finalTile, ...s.board] : [...s.board, finalTile];
            nextAiHands[aiIdx] = aiHand.filter(t => t !== playedTile);
            nextHistory = [`${BOT_DATA[aiIdx].name} jalan.`, ...s.history].slice(0, 5);
          } else {
            nextHistory = [`${BOT_DATA[aiIdx].name} Pass.`, ...s.history].slice(0, 5);
          }

          const winner = checkGameOver(nextBoard, s.playerHand, nextAiHands);
          isAiThinking.current = false;

          return {
            ...s,
            aiHands: nextAiHands,
            board: nextBoard,
            turn: (s.turn + 1) % 4,
            status: winner ? 'ended' : 'playing',
            winner: winner || undefined,
            history: nextHistory,
          };
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [state.turn, state.status, checkGameOver]);

  return (
    <div className="flex flex-col h-screen bg-[#042f2e] text-white relative overflow-hidden font-sans">
      <EmoteOverlay />

      {/* Header */}
      <div className="p-4 flex justify-between items-center bg-black/30 backdrop-blur-md border-b border-white/10 z-20">
        <button onClick={onExit} className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/40 px-4 py-2 rounded-xl transition-all border border-red-500/50">
          <LogOut size={16}/> <span className="font-bold text-xs">{t.menu}</span>
        </button>
        <div className="flex flex-col items-center">
          <h2 className="text-xl font-black italic tracking-tighter text-yellow-400 uppercase" style={{ fontFamily: 'Bungee' }}>{t.gapleTitle} PRO</h2>
          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold uppercase tracking-[0.2em]">
            <Hash size={10}/> Room #Vip-2026
          </div>
        </div>
        <button onClick={initGame} className="p-2 bg-emerald-800 rounded-full border border-white/10 hover:rotate-180 transition-transform duration-500">
          <RefreshCw size={18}/>
        </button>
      </div>

      {/* Opponents Section */}
      <div className="absolute top-24 left-0 right-0 flex justify-around pointer-events-none z-10 px-4">
        {state.aiHands.map((hand, i) => (
          <motion.div 
            key={i} 
            animate={state.turn === i + 1 ? { y: 10, scale: 1.1 } : { y: 0, scale: 1 }}
            className={`flex flex-col items-center p-3 rounded-3xl transition-all duration-300 ${state.turn === i + 1 ? 'bg-yellow-400/20 ring-2 ring-yellow-400 shadow-2xl' : 'opacity-40'}`}
          >
            <div className="relative">
              <div className="w-14 h-14 bg-emerald-800 rounded-full flex items-center justify-center overflow-hidden shadow-inner border-2 border-emerald-600">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${BOT_DATA[i].seed}`} alt="avatar" />
              </div>
              <div className="absolute -top-1 -right-1 bg-yellow-500 text-black text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#042f2e]">
                {hand.length}
              </div>
            </div>
            <p className="mt-1 text-[10px] font-black uppercase text-emerald-300">{BOT_DATA[i].name}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Board Display */}
      <div className="flex-1 flex flex-col justify-center items-center p-4 relative">
        <div 
          ref={boardRef}
          className="w-full flex items-center gap-2 overflow-x-auto py-20 px-[45vw] no-scrollbar scroll-smooth"
        >
          <AnimatePresence mode="popLayout">
            {state.board.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-emerald-500/20 font-black border-4 border-dashed border-emerald-500/10 p-16 rounded-[4rem] uppercase tracking-[1em] text-center"
              >
                Board Ready
              </motion.div>
            ) : (
              state.board.map((tile, i) => (
                <motion.div
                  key={`${tile[0]}-${tile[1]}-${i}`}
                  initial={{ scale: 0, rotate: 45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="shrink-0"
                >
                  <DominoTile domino={tile} horizontal />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Status Toast */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 pointer-events-none">
           <AnimatePresence mode="wait">
             <motion.div 
               key={state.history[0]}
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               className="bg-black/60 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 text-xs font-bold text-emerald-300 whitespace-nowrap"
             >
               {state.history[0]}
             </motion.div>
           </AnimatePresence>
        </div>
      </div>

      {/* Player Section */}
      <div className="bg-black/50 backdrop-blur-3xl p-6 border-t-2 border-emerald-500/20 z-20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${state.turn === 0 ? 'bg-emerald-500 animate-pulse' : 'bg-white/20'}`}></div>
            <span className={`text-[10px] font-black tracking-widest uppercase ${state.turn === 0 ? 'text-emerald-500' : 'text-white/40'}`}>
              {state.turn === 0 ? t.yourTurn : '...'}
            </span>
          </div>
          {state.turn === 0 && (
             <div className="text-[10px] text-yellow-400 font-bold animate-pulse flex items-center gap-1 uppercase">
               <AlertCircle size={10}/> {lang === 'zh' ? '请选择匹配的牌' : 'Pilih kartu yang cocok'}
             </div>
          )}
        </div>

        <div className="flex gap-4 overflow-x-auto pb-6 px-4 justify-center min-h-[140px]">
          <AnimatePresence>
            {state.playerHand.map((tile, i) => {
              const placement = canPlay(tile, state.board);
              const isTurn = state.turn === 0 && state.status === 'playing';
              return (
                <motion.div 
                  key={`${tile[0]}-${tile[1]}`}
                  layout
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="flex flex-col gap-2 items-center"
                >
                   {placement && isTurn && (
                     <div className="flex gap-2">
                       {(placement === 'left' || placement === 'both') && (
                         <button onClick={() => handlePlay(tile, 'left')} className="bg-emerald-500 p-2 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all">
                           <ChevronLeft size={20}/>
                         </button>
                       )}
                       {(placement === 'right' || placement === 'both') && (
                         <button onClick={() => handlePlay(tile, 'right')} className="bg-amber-500 p-2 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all">
                           <ChevronRight size={20}/>
                         </button>
                       )}
                     </div>
                   )}
                   <DominoTile 
                      domino={tile} 
                      disabled={!isTurn || !placement}
                      highlight={!!placement && isTurn}
                   />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        
        {state.turn === 0 && state.status === 'playing' && !state.playerHand.some(t => canPlay(t, state.board)) && (
          <motion.button 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => { addLog("Pass."); setState(s => ({ ...s, turn: 1 })); }} 
            className="w-full bg-gradient-to-r from-red-600 to-red-800 text-white font-black py-4 rounded-2xl shadow-xl uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
          >
            Pass ✋
          </motion.button>
        )}
      </div>

      {/* Result Overlay */}
      <AnimatePresence>
        {state.status === 'ended' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center z-[200] p-6 text-center"
          >
            <motion.div 
              initial={{ scale: 0.5, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#064e3b] border-4 border-yellow-400 p-8 rounded-[3rem] shadow-[0_0_80px_rgba(251,191,36,0.2)] max-w-sm w-full overflow-hidden"
            >
              <h1 className="text-5xl font-black text-yellow-400 mb-4 italic uppercase tracking-tight px-2" style={{ fontFamily: 'Bungee', lineHeight: '1.2' }}>
                {state.winner?.includes('You') ? t.win : t.lose}
              </h1>
              <p className="text-lg font-bold mb-8 text-white/80 uppercase tracking-widest">
                {state.winner}
              </p>
              <button 
                onClick={initGame} 
                className="w-full bg-yellow-400 text-black font-black py-4 px-6 rounded-2xl text-lg hover:scale-105 transition-all shadow-xl border-b-6 border-amber-700 active:border-b-0 active:translate-y-1"
              >
                {t.mainLagi}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
