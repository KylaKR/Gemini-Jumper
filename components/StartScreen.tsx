import React from 'react';

interface StartScreenProps {
  onStart: () => void;
  highScore: number;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart, highScore }) => {
  return (
    <div className="w-full max-w-sm h-[600px] bg-gray-900/50 backdrop-blur-sm border-2 border-indigo-400 shadow-lg shadow-indigo-500/50 rounded-lg flex flex-col items-center justify-center text-center p-8">
      <h1 className="text-5xl font-bold text-cyan-400 drop-shadow-[0_0_10px_rgba(0,255,255,0.7)]">
        GEMINI
      </h1>
      <h2 className="text-6xl font-bold text-white mb-6 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
        JUMPER
      </h2>

      <div className="text-indigo-200 mb-8 space-y-2">
        <p className="font-bold text-lg">-- CONTROLS --</p>
        <p>Move: <span className="text-white">A/D</span> or <span className="text-white">Arrow Keys</span></p>
        <p>Jump: <span className="text-white">Spacebar</span> or <span className="text-white">Click/Tap</span></p>
        <p className="pt-2">Collect <span className="text-yellow-300">Power-ups</span> for a boost!</p>
      </div>
      
      <button
        onClick={onStart}
        className="bg-cyan-400 text-gray-900 font-bold py-4 px-10 rounded-lg text-2xl transition-all duration-300 ease-in-out hover:bg-white hover:shadow-2xl hover:shadow-cyan-400/50 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-cyan-300"
      >
        START
      </button>
      <div className="mt-10 text-xl text-violet-300">
        High Score: <span className="font-bold text-white">{highScore}</span>
      </div>
    </div>
  );
};

export default StartScreen;
