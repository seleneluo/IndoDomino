
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameMode, Language } from '../types';
import { IGRS_LABEL, TEXTS } from '../constants';
import { Coins, Settings, Mail, Trophy, Zap, Info, X, Globe } from 'lucide-react';

interface Props {
  onSelect: (mode: GameMode) => void;
  lang: Language;
  setLang: (l: Language) => void;
}

export const GameHub: React.FC<Props> = ({ onSelect, lang, setLang }) => {
  const [showBonus, setShowBonus] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const t = TEXTS[lang];

  return (
    <div className="w-full flex flex-col p-6 items-center min-h-screen">
      {/* Animated Glow Background */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500/10 blur-[100px] rounded-full pointer-events-none z-0"></div>

      {/* Daily Bonus Modal */}
      <AnimatePresence>
        {showBonus && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-gradient-to-br from-emerald-800 to-emerald-950 p-1 rounded-[3rem] shadow-[0_0_100px_rgba(16,185,129,0.3)] relative max-w-sm w-full"
            >
              <div className="bg-emerald-950 rounded-[2.8rem] p-8 flex flex-col items-center text-center">
                <button onClick={() => setShowBonus(false)} className="absolute top-6 right-6 text-emerald-500 hover:text-white transition-colors">
                  <X size={24} />
                </button>
                <div className="w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(251,191,36,0.5)] mb-6 animate-bounce">
                  <Coins size={48} className="text-amber-700" />
                </div>
                <h2 className="text-3xl font-black text-white italic tracking-tight mb-2" style={{ fontFamily: 'Bungee' }}>{t.bonusTitle}</h2>
                <p className="text-emerald-400 font-bold mb-6">{t.bonusSub}</p>
                <div className="bg-black/40 px-6 py-3 rounded-2xl border border-yellow-400/30 mb-8">
                  <span className="text-2xl font-black text-yellow-400">Rp 50.000</span>
                </div>
                <button 
                  onClick={() => setShowBonus(false)}
                  className="w-full bg-yellow-400 text-black font-black py-4 rounded-2xl text-xl shadow-xl hover:bg-yellow-300 transition-all border-b-4 border-amber-700 active:border-b-0 active:translate-y-1"
                >
                  {t.claim}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-emerald-900/90 border-2 border-emerald-500/30 p-8 rounded-[2rem] max-w-sm w-full relative"
            >
              <button onClick={() => setShowSettings(false)} className="absolute top-4 right-4 text-emerald-500 hover:text-white">
                <X size={24} />
              </button>
              <h2 className="text-2xl font-black text-white mb-8 italic" style={{ fontFamily: 'Bungee' }}>{t.settings}</h2>
              
              <div className="space-y-6">
                <div className="flex flex-col gap-3">
                  <label className="text-sm font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                    <Globe size={16} /> {t.language}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setLang('id')}
                      className={`py-3 rounded-xl font-bold transition-all ${lang === 'id' ? 'bg-yellow-400 text-black shadow-lg scale-105' : 'bg-emerald-800 text-white hover:bg-emerald-700'}`}
                    >
                      Indonesian
                    </button>
                    <button 
                      onClick={() => setLang('zh')}
                      className={`py-3 rounded-xl font-bold transition-all ${lang === 'zh' ? 'bg-yellow-400 text-black shadow-lg scale-105' : 'bg-emerald-800 text-white hover:bg-emerald-700'}`}
                    >
                      中文 (测试)
                    </button>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowSettings(false)}
                className="w-full mt-10 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-500 transition-all"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Profile Bar */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full flex justify-between items-center mb-10 max-w-5xl z-10"
      >
        <div className="flex items-center gap-4 bg-emerald-900/40 p-2 pr-6 rounded-full border border-emerald-700/50 backdrop-blur-md">
          <div className="w-12 h-12 bg-white rounded-full border-2 border-yellow-400 overflow-hidden shadow-lg">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=LuckyPlayer" alt="avatar" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight">Sultan_Gacor2026</p>
            <div className="flex items-center gap-1 text-yellow-400 font-bold text-xs">
              <Coins size={12} className="text-yellow-500" />
              <span>Rp 12,500,000</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button className="bg-emerald-800/80 p-3 rounded-full hover:bg-emerald-700 transition-colors border border-white/10">
            <Mail size={18} />
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className="bg-emerald-800/80 p-3 rounded-full hover:bg-emerald-700 transition-colors border border-white/10"
          >
            <Settings size={18} />
          </button>
          <div className="bg-gradient-to-br from-red-600 to-red-800 text-white font-black px-4 py-1 rounded-lg flex items-center shadow-lg border-2 border-red-500/50 text-sm">
            {IGRS_LABEL}
          </div>
        </div>
      </motion.div>

      {/* Brand Header */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-12 relative z-10"
      >
        <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-700 drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)] italic tracking-tighter uppercase" style={{ fontFamily: 'Bungee, cursive' }}>
          {t.hubTitle}
        </h1>
        <div className="flex items-center justify-center gap-2 mt-1">
          <div className="h-px w-8 bg-emerald-500"></div>
          <p className="text-emerald-400 tracking-[0.4em] font-bold text-[10px] uppercase">{t.hubSubtitle}</p>
          <div className="h-px w-8 bg-emerald-500"></div>
        </div>
      </motion.div>

      {/* Game Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-5xl z-10 mb-10">
        <GameCard 
          title={t.gapleTitle} 
          subtitle={t.gapleSub} 
          color="emerald" 
          tag="HOT" 
          icon={<Zap className="text-yellow-400" />}
          img="https://images.unsplash.com/photo-1578332152336-932d56637841?q=80&w=800"
          onClick={() => onSelect(GameMode.GAPLE)}
          delay={0.4}
        />
        <GameCard 
          title={t.qiuqiuTitle} 
          subtitle={t.qiuqiuSub} 
          color="amber" 
          tag="99" 
          icon={<Trophy className="text-amber-400" />}
          img="https://images.unsplash.com/photo-1541272465439-5e7440938f6d?q=80&w=800"
          onClick={() => onSelect(GameMode.QIUQIU)}
          delay={0.5}
        />
      </div>

      {/* News Ticker */}
      <div className="w-full max-w-5xl bg-black/40 backdrop-blur-md rounded-full py-4 px-6 flex items-center gap-4 border border-white/5 z-10 mb-10">
        <span className="bg-yellow-500 text-black text-[10px] font-black px-2 py-0.5 rounded italic">NEWS</span>
        <div className="overflow-hidden flex-1 relative h-5">
           <motion.p 
             animate={{ x: [-200, 800] }} 
             transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
             className="whitespace-nowrap text-xs text-emerald-100/70"
           >
             M. Ibrahim baru saja memenangkan Grand Jackpot Rp 50.000.000 di Room #007! • Bonus harian telah ditambahkan ke akun anda!
           </motion.p>
        </div>
      </div>

      {/* Footer Nav */}
      <motion.div 
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        className="mt-auto w-full max-w-5xl flex justify-between items-center py-8 border-t border-emerald-900/50 z-10"
      >
        <div className="flex flex-wrap gap-4 sm:gap-8 text-xs font-bold text-emerald-500/80 tracking-widest uppercase">
          <button className="hover:text-yellow-400 flex items-center gap-2"><Info size={14}/> {t.guide}</button>
          <button className="hover:text-yellow-400 flex items-center gap-2"><Trophy size={14}/> {t.ranking}</button>
          <button className="hover:text-yellow-400 flex items-center gap-2"><Zap size={14}/> {t.events}</button>
        </div>
        <p className="text-[10px] font-mono text-white/20">INDODOMINO v2.6.5-PRO (IGRS-COMPLIANT)</p>
      </motion.div>
    </div>
  );
};

const GameCard = ({ title, subtitle, color, tag, icon, img, onClick, delay }: any) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={onClick}
      className={`group relative h-80 bg-${color}-900 rounded-[2rem] overflow-hidden cursor-pointer shadow-2xl border-4 border-white/5 hover:border-yellow-400 transition-all duration-500`}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent z-10 opacity-80"></div>
      <img src={img} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-60" alt={title} />
      
      <div className="absolute inset-0 bg-emerald-500/10 group-hover:opacity-100 opacity-0 transition-opacity z-10"></div>

      <div className="absolute bottom-8 left-8 z-20 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-4xl font-black text-white italic group-hover:text-yellow-400 transition-colors" style={{ fontFamily: 'Bungee' }}>{title}</h3>
        </div>
        <p className="text-white/60 text-xs font-semibold tracking-wider uppercase ml-1">{subtitle}</p>
      </div>
      
      <div className="absolute top-6 right-6 z-20 bg-yellow-400 text-black text-[10px] font-black px-3 py-1 rounded-full shadow-lg transform rotate-12 group-hover:rotate-0 transition-transform">
        {tag}
      </div>
    </motion.div>
  );
}
