
import React from 'react';
import { GameUIState, PlayerUIState, Character } from '../types';

interface HealthBarProps {
  player: PlayerUIState;
  align: 'left' | 'right';
}

const HealthBar: React.FC<HealthBarProps> = ({ player, align }) => {
  const hpPercent = (player.hp / player.maxHp) * 100;
  const shieldPercent = (player.shield / player.maxHp) * 100;
  
  let hpColor = 'bg-green-500';
  if (hpPercent < 60) hpColor = 'bg-yellow-500';
  if (hpPercent < 30) hpColor = 'bg-red-500';

  return (
    <div className={`w-[45%] max-w-2xl`}>
        <div className={`relative w-full h-10 bg-black/50 border-2 border-white/20 rounded-md p-1`}>
            <div className="w-full h-full bg-gray-700 rounded-sm overflow-hidden">
                <div 
                    className={`h-full ${hpColor} transition-all duration-300 ease-linear`} 
                    style={{ width: `${hpPercent}%` }}
                />
                <div 
                    className="absolute top-0 left-0 h-full bg-yellow-400/70" 
                    style={{ width: `${shieldPercent}%` }}
                />
            </div>
            <div className={`absolute inset-0 flex items-center ${align === 'left' ? 'justify-start px-4' : 'justify-end px-4'}`}>
                <p className="text-white font-bold text-lg" style={{ textShadow: '2px 2px 3px black' }}>
                    {player.name}
                </p>
            </div>
             <div className={`absolute inset-0 flex items-center ${align === 'left' ? 'justify-end px-4' : 'justify-start px-4'}`}>
                <p className="text-white font-mono font-semibold text-sm" style={{ textShadow: '2px 2px 3px black' }}>
                    {player.hp} / {player.maxHp}
                </p>
            </div>
        </div>
    </div>
  );
};

interface CooldownsProps {
  player: PlayerUIState;
  character: Character;
  align: 'left' | 'right';
  keybinds: string[];
}

const Cooldowns: React.FC<CooldownsProps> = ({ player, character, align, keybinds }) => {
    const abilities = Object.keys(player.cooldowns) as Array<keyof typeof player.cooldowns>;
    const abilityDefs = Object.values(character.abilities);

    return (
        <div className={`absolute top-24 ${align === 'left' ? 'left-5' : 'right-5'} w-56 space-y-2`}>
            {abilities.map((key, i) => {
                const cd = player.cooldowns[key];
                const maxCd = player.maxCooldowns[key];
                const ready = cd === 0;
                const fillPercent = ready ? 100 : 100 - (cd / maxCd) * 100;
                const isHyper = key === 'hyper';
                
                return (
                    <div key={key} className={`relative flex items-center gap-2 ${align === 'right' ? 'flex-row-reverse' : ''} bg-black/60 p-1.5 rounded-md border border-white/10 transition-shadow duration-300 ${ready ? (isHyper ? 'shadow-yellow-400/50 shadow-lg' : 'shadow-cyan-400/50 shadow-lg') : ''}`}>
                        <div className={`font-bold text-sm h-8 w-8 flex items-center justify-center rounded ${ready ? (isHyper ? 'bg-yellow-400 text-black' : 'bg-cyan-400 text-black') : 'bg-gray-700 text-gray-400'}`}>
                            {keybinds[i]}
                        </div>
                        <div className="flex-1">
                            <p className="text-white text-xs font-semibold truncate" title={abilityDefs[i].name}>{abilityDefs[i].name}</p>
                            <div className="w-full h-3 bg-gray-800 rounded-sm overflow-hidden mt-1 border border-black/50">
                                <div
                                    className={`h-full transition-all duration-100 ${ready ? (isHyper ? 'bg-yellow-400' : 'bg-cyan-400') : 'bg-gray-600'}`}
                                    style={{ width: `${fillPercent}%`}}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

interface GameUIProps {
  uiState: GameUIState;
  p1Char: Character;
  p2Char: Character;
}

export const GameUI: React.FC<GameUIProps> = ({ uiState, p1Char, p2Char }) => {
  return (
    <div className="absolute inset-0 pointer-events-none select-none">
      {/* Top Bar: Health and Score */}
      <div className="absolute top-5 w-full flex justify-between items-center px-5">
        <HealthBar player={uiState.p1} align="left" />
        <div className="text-center text-white p-2 bg-black/50 rounded-lg border-2 border-white/20 -mt-2">
            <h2 className="text-2xl font-bold" style={{ textShadow: '2px 2px 4px black' }}>ROUND {uiState.round}</h2>
            <p className="text-4xl font-bold" style={{ textShadow: '2px 2px 4px black' }}>{uiState.p1Score} - {uiState.p2Score}</p>
        </div>
        <HealthBar player={uiState.p2} align="right" />
      </div>

      {/* Cooldowns */}
      <Cooldowns player={uiState.p1} character={p1Char} align="left" keybinds={['1', '2', '3', '4']} />
      <Cooldowns player={uiState.p2} character={p2Char} align="right" keybinds={['7', '8', '9', '0']} />

      {/* Round Transition Message */}
      {uiState.roundState !== 'FIGHTING' && (
        <div className="absolute inset-0 bg-black/60 flex flex-col justify-center items-center">
            <h1 className="text-8xl text-white font-bold animate-fade-in-scale-up" style={{ textShadow: '0 0 15px black' }}>
                {uiState.roundMessage}
            </h1>
            <p className="text-6xl text-yellow-400 font-bold mt-4 animate-fade-in-scale-up" style={{ animationDelay: '0.3s', textShadow: '0 0 10px black' }}>
                {uiState.subMessage}
            </p>
        </div>
      )}
    </div>
  );
};