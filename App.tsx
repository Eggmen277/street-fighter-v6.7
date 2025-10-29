
import React, { useState, useCallback } from 'react';
import { CharacterSelectScreen } from './components/CharacterSelectScreen';
import { GameScreen } from './components/GameScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { GameState, Character } from './types';
import { CHARACTERS } from './game/characters';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.CHAR_SELECT);
  const [selections, setSelections] = useState<{ p1: Character; p2: Character } | null>(null);
  const [winner, setWinner] = useState<Character | null>(null);

  const handleGameStart = useCallback((p1Index: number, p2Index: number) => {
    setSelections({ p1: CHARACTERS[p1Index], p2: CHARACTERS[p2Index] });
    setGameState(GameState.FIGHTING);
  }, []);

  const handleGameOver = useCallback((winnerCharacter: Character) => {
    setWinner(winnerCharacter);
    setGameState(GameState.GAME_OVER);
  }, []);

  const handlePlayAgain = useCallback(() => {
    setWinner(null);
    setGameState(GameState.FIGHTING);
  }, []);

  const handleBackToCharSelect = useCallback(() => {
    setWinner(null);
    setSelections(null);
    setGameState(GameState.CHAR_SELECT);
  }, []);

  const renderScreen = () => {
    switch (gameState) {
      case GameState.FIGHTING:
        if (selections) {
          return <GameScreen p1={selections.p1} p2={selections.p2} onGameOver={handleGameOver} />;
        }
        // Fallback to char select if selections are missing
        setGameState(GameState.CHAR_SELECT);
        return <CharacterSelectScreen onGameStart={handleGameStart} />;
      
      case GameState.GAME_OVER:
        return (
          <GameOverScreen
            winner={winner}
            onPlayAgain={handlePlayAgain}
            onCharSelect={handleBackToCharSelect}
          />
        );
      
      case GameState.CHAR_SELECT:
      default:
        return <CharacterSelectScreen onGameStart={handleGameStart} />;
    }
  };

  return (
    <div className="w-screen h-screen bg-black font-sans overflow-hidden">
      {renderScreen()}
    </div>
  );
};

export default App;