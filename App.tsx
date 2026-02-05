
import React, { useState } from 'react';
import { GameMode, Language } from './types';
import { GameHub } from './components/GameHub';
import { GapleGame } from './components/GapleGame';
import { QiuQiuGame } from './components/QiuQiuGame';

const App: React.FC = () => {
  const [mode, setMode] = useState<GameMode>(GameMode.HUB);
  const [lang, setLang] = useState<Language>('id');

  return (
    <div className="min-h-screen">
      {mode === GameMode.HUB && (
        <GameHub 
          onSelect={(m) => setMode(m)} 
          lang={lang} 
          setLang={setLang} 
        />
      )}
      
      {mode === GameMode.GAPLE && (
        <GapleGame 
          onExit={() => setMode(GameMode.HUB)} 
          lang={lang} 
        />
      )}

      {mode === GameMode.QIUQIU && (
        <QiuQiuGame 
          onExit={() => setMode(GameMode.HUB)} 
          lang={lang} 
        />
      )}
    </div>
  );
};

export default App;
