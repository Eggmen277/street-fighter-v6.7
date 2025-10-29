
import React from 'react';
import { Character } from '../types';

interface GameOverScreenProps {
  winner: Character | null;
  onPlayAgain: () => void;
  onCharSelect: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({ winner, onPlayAgain, onCharSelect }) => {
  if (!winner) {
    // Fallback in case winner is null, though it shouldn't happen in the normal flow
    return (
        <div className="absolute inset-0 bg-black flex items-center justify-center">
            <p className="text-white text-2xl">Loading results...</p>
        </div>
    );
  }

  return (
    <div 
        className="absolute inset-0 z-10 flex flex-col justify-center items-center backdrop-blur-md p-8"
        style={{
            background: 'radial-gradient(ellipse at center, rgba(17,24,39,0.8) 0%, rgba(10,10,20,0.95) 100%)'
        }}
    >
        <div className="relative w-full max-w-2xl text-center">
            {/* Character Portrait */}
            <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-80 h-80 flex items-center justify-center">
                <div 
                    className="absolute inset-0 bg-yellow-400 rounded-full blur-3xl opacity-30 animate-pulse"
                />
                <img 
                    src={winner.imageSrc} 
                    alt={winner.name} 
                    className="max-w-full max-h-full object-contain drop-shadow-[0_10px_35px_rgba(255,255,150,0.25)]"
                />
            </div>
            
            {/* Main Content Box */}
            <div className="relative mt-20 bg-gradient-to-b from-gray-800/70 to-gray-900/80 border-2 border-yellow-500/50 rounded-2xl pt-48 pb-12 px-8 shadow-2xl shadow-yellow-500/10">
                <h1 className="text-7xl font-bold text-white tracking-wider uppercase" style={{ textShadow: '0 4px 15px rgba(0,0,0,0.5)' }}>
                    <span className="text-yellow-400">{winner.name}</span> WINS!
                </h1>
                
                {/* Buttons */}
                <div className="flex justify-center gap-6 mt-12">
                    <button
                        onClick={onPlayAgain}
                        className="group flex items-center gap-3 px-8 py-4 bg-green-600 text-white font-bold text-xl rounded-lg shadow-lg border-2 border-transparent hover:bg-green-500 hover:border-white/50 transition-all transform hover:scale-105"
                    >
                        <svg className="w-6 h-6 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h5M20 20v-5h-5M4 9a9 9 0 0114.53-2.83A9.003 9.003 0 0115 20"></path></svg>
                        Play Again
                    </button>
                    <button
                        onClick={onCharSelect}
                        className="group flex items-center gap-3 px-8 py-4 bg-blue-600 text-white font-bold text-xl rounded-lg shadow-lg border-2 border-transparent hover:bg-blue-500 hover:border-white/50 transition-all transform hover:scale-105"
                    >
                        <svg className="w-6 h-6 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21v-1a6 6 0 00-1-3.749"></path></svg>
                        Change Fighter
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};
