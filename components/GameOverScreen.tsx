
import React from 'react';

interface GameOverScreenProps {
  score: number;
  highScore: number;
  onRestart: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, highScore, onRestart }) => {
  return (
    <div className="w-full max-w-sm h-[600px] bg-gray-900/50 backdrop-blur-sm border-2 border-red-500 shadow-lg shadow-red-500/50 rounded-lg flex flex-col items-center justify-center text-center p-8">
      <h1 className="text-6xl font-bold text-red-500 drop-shadow-[0_0_10px_rgba(255,0,0,0.7)] mb-6">
        GAME OVER
      </h1>

      <div className="text-2xl text-gray-300 mb-2">SCORE</div>
      <div className="text-7xl font-bold text-white mb-8">{score}</div>

      <div className="text-xl text-gray-300 mb-2">HIGH SCORE</div>
      <div className="text-4xl font-bold text-cyan-400 mb-12">{highScore}</div>
      
      <button
        onClick={onRestart}
        className="bg-cyan-400 text-gray-900 font-bold py-4 px-10 rounded-lg text-2xl transition-all duration-300 ease-in-out hover:bg-white hover:shadow-2xl hover:shadow-cyan-400/50 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-cyan-300"
      >
        PLAY AGAIN
      </button>
    </div>
  );
};

export default GameOverScreen;
