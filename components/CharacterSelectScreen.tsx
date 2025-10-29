
import React, { useState } from 'react';
import { Character } from '../types';
import { CHARACTERS } from '../game/characters';

interface CharacterSelectScreenProps {
  onGameStart: (p1Index: number, p2Index: number) => void;
}

const CharacterCard: React.FC<{
  character: Character;
  isSelected: boolean;
  isPlayer1: boolean;
  isPlayer2: boolean;
  onHover: () => void;
  onClick: () => void;
}> = ({ character, isSelected, isPlayer1, isPlayer2, onHover, onClick }) => {
  
  const playerIndicator = (player: string, color: string) => (
    <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-sm font-bold text-white ${color} rounded-full shadow-lg z-20`}>
      {player}
    </div>
  );

  return (
    <div
      className="relative flex flex-col items-center justify-between w-48 h-64 bg-gray-900/50 border-2 border-transparent rounded-lg cursor-pointer transition-all duration-200 hover:scale-105 hover:border-yellow-400 hover:z-10 backdrop-blur-sm overflow-hidden"
      onMouseEnter={onHover}
      onClick={onClick}
      style={{ borderColor: isSelected ? '#f59e0b' : (isPlayer1 || isPlayer2) ? (isPlayer1 ? '#06b6d4' : '#f97316') : 'transparent' }}
    >
      {isPlayer1 && playerIndicator('P1', 'bg-cyan-500')}
      {isPlayer2 && playerIndicator('P2', 'bg-orange-600')}
      
      <div className="flex-grow flex items-center justify-center w-full h-full p-4">
        <img 
          src={character.imageSrc} 
          alt={character.name} 
          className="max-w-full max-h-full object-contain"
        />
      </div>
      
      <div className="w-full py-2 text-center bg-black/50 rounded-b-md">
        <h3 className="text-md font-bold text-white">{character.name}</h3>
      </div>
    </div>
  );
};

const AbilityDisplay: React.FC<{ character: Character | null }> = ({ character }) => {
  if (!character) {
    return (
      <div className="w-64 h-full flex items-center justify-center text-gray-500 italic">
        Hover over a character
      </div>
    );
  }
  
  const abilities = Object.values(character.abilities);
  
  return (
    <div className="w-64 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
      <h3 className="text-2xl font-bold text-yellow-400 mb-4 text-center">{character.name}</h3>
      <div className="space-y-3">
        {abilities.map((ability, index) => (
          <div key={ability.name} className="p-2 bg-gray-900/70 rounded">
            <p className="font-semibold text-white">{ability.name}</p>
            <p className="text-xs text-gray-400">
              {index === 3 ? 'Hyper Ability' : `Ability ${index + 1}`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};


export const CharacterSelectScreen: React.FC<CharacterSelectScreenProps> = ({ onGameStart }) => {
  const [p1Selection, setP1Selection] = useState<number | null>(null);
  const [p2Selection, setP2Selection] = useState<number | null>(null);
  const [p1Ready, setP1Ready] = useState(false);
  const [p2Ready, setP2Ready] = useState(false);
  const [hoveredChar, setHoveredChar] = useState<Character | null>(null);

  const handleSelect = (index: number) => {
    if (!p1Ready) {
      setP1Selection(index);
      setP1Ready(true);
    } else if (!p2Ready) {
      if (index !== p1Selection) {
        setP2Selection(index);
        setP2Ready(true);
      }
    }
  };

  const handleReset = () => {
    setP1Selection(null);
    setP2Selection(null);
    setP1Ready(false);
    setP2Ready(false);
    setHoveredChar(null);
  };
  
  const allReady = p1Ready && p2Ready;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-b from-gray-900 to-blue-900/70">
      <h1 className="text-6xl font-bold text-yellow-400 mb-4 tracking-wider" style={{ textShadow: '0 0 10px #f59e0b' }}>
        CHOOSE YOUR FIGHTER
      </h1>
      <p className="text-gray-300 mb-8">Player 1 selects, then Player 2 selects.</p>

      <div className="flex w-full max-w-screen-xl items-center justify-center gap-8">
        <AbilityDisplay character={p1Selection !== null ? CHARACTERS[p1Selection] : hoveredChar} />
        
        <div className="flex flex-wrap justify-center gap-8 max-w-5xl">
          {CHARACTERS.map((char, index) => (
            <CharacterCard
              key={char.name}
              character={char}
              isSelected={hoveredChar?.name === char.name && p1Selection !== index && p2Selection !== index}
              isPlayer1={p1Selection === index}
              isPlayer2={p2Selection === index}
              onHover={() => setHoveredChar(char)}
              onClick={() => handleSelect(index)}
            />
          ))}
        </div>
        
        <AbilityDisplay character={p2Selection !== null ? CHARACTERS[p2Selection] : (p1Ready ? hoveredChar : null)} />
      </div>

      <div className="mt-12 flex items-center space-x-6">
        <div className="text-center w-48">
            <p className="text-cyan-400 font-bold text-xl">PLAYER 1</p>
            <p className="text-white text-lg h-8 truncate">{p1Selection !== null ? CHARACTERS[p1Selection].name : '...'}</p>
        </div>
        
        <div className="flex flex-col items-center space-y-2">
            <button
                onClick={() => {
                  if (allReady && p1Selection !== null && p2Selection !== null) {
                    onGameStart(p1Selection, p2Selection);
                  }
                }}
                disabled={!allReady}
                className={`px-12 py-4 text-2xl font-bold rounded-lg transition-all duration-300 transform 
                ${allReady ? 'bg-green-500 hover:bg-green-400 text-white shadow-lg hover:scale-105 animate-pulse' 
                           : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
            >
                START
            </button>
            <button
                onClick={handleReset}
                className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg transition-transform hover:scale-105"
            >
                Reset
            </button>
        </div>
        
        <div className="text-center w-48">
            <p className="text-orange-500 font-bold text-xl">PLAYER 2</p>
            <p className="text-white text-lg h-8 truncate">{p2Selection !== null ? CHARACTERS[p2Selection].name : '...'}</p>
        </div>
      </div>
    </div>
  );
};
