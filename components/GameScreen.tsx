import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Character, GameUIState, PlayerUIState } from '../types';
import { GameEngine } from '../game/engine';
import { GameUI } from './GameUI';

interface GameScreenProps {
  p1: Character;
  p2: Character;
  onGameOver: (winner: Character) => void;
}

const initialPlayerUIState: PlayerUIState = {
    hp: 100,
    maxHp: 100,
    shield: 0,
    name: '',
    cooldowns: { ab1: 0, ab2: 0, ab3: 0, hyper: 0 },
    maxCooldowns: { ab1: 1, ab2: 1, ab3: 1, hyper: 1 },
};

export const GameScreen: React.FC<GameScreenProps> = ({ p1, p2, onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameEngineRef = useRef<GameEngine | null>(null);
  const [uiState, setUiState] = useState<GameUIState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const onUIUpdate = useCallback((newState: GameUIState) => {
    setUiState(newState);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let isMounted = true;
    
    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const engine = new GameEngine(ctx, p1, p2, onGameOver, onUIUpdate);
    gameEngineRef.current = engine;
    
    engine.init().then(() => {
        if (isMounted) {
            setIsLoading(false);
            engine.start();
        }
    });

    return () => {
      isMounted = false;
      engine.stop();
    };
  }, [p1, p2, onGameOver, onUIUpdate]);
  
  const getInitialUIState = (): GameUIState => ({
      p1: { ...initialPlayerUIState, name: p1.name, maxCooldowns: { ab1: p1.abilities.ab1.cd, ab2: p1.abilities.ab2.cd, ab3: p1.abilities.ab3.cd, hyper: p1.abilities.hyper.cd } },
      p2: { ...initialPlayerUIState, name: p2.name, maxCooldowns: { ab1: p2.abilities.ab1.cd, ab2: p2.abilities.ab2.cd, ab3: p2.abilities.ab3.cd, hyper: p2.abilities.hyper.cd } },
      round: 1,
      p1Score: 0,
      p2Score: 0,
      roundState: 'PRE_ROUND',
      roundMessage: 'Round 1',
      subMessage: 'FIGHT!',
  });

  return (
    <div className="w-full h-full relative bg-black">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-20">
            <p className="text-2xl text-white animate-pulse">Loading Arena...</p>
        </div>
      )}
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
      <GameUI 
        uiState={uiState ?? getInitialUIState()} 
        p1Char={p1}
        p2Char={p2}
      />
    </div>
  );
};
